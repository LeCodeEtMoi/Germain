/**
 * Outils pour la seconde moitié du TD 2 : chiffrement de Hill, théorème
 * d'Euler, RSA, ordre d'un élément, générateurs et Diffie-Hellman.
 *
 * Tous les calculs restent entiers. Les modules manipulés sont petits
 * (moins de 10^5), si bien que les produits intermédiaires tiennent
 * largement dans un entier exact du JavaScript.
 */
import { choisir, entier, melanger } from '@/lib/maths.ts';
import { mod, versLettre, versNombre } from './_crypto.ts';
import { indicatriceEuler, inverseModulaire, inversiblesDe, pgcd, puissanceMod } from './_arithmetique.ts';

/* ================================================================
   Chiffrement de Hill  (bigraphique, matrice 2 × 2 modulo 26)
================================================================ */

/** La matrice [[a, b], [c, d]] appliquée au couple (x1 ; x2). */
export interface MatriceHill {
  a: number;
  b: number;
  c: number;
  d: number;
}

export const determinantHill = (m: MatriceHill): number => mod(m.a * m.d - m.b * m.c, 26);

/** Une matrice est inversible modulo 26 si son déterminant l'est. */
export const estInversibleHill = (m: MatriceHill): boolean => pgcd(determinantHill(m), 26) === 1;

/** (x1 ; x2) ↦ (a x1 + b x2 ; c x1 + d x2) modulo 26. */
export const hillAppliquer = (m: MatriceHill, x1: number, x2: number): [number, number] => [
  mod(m.a * x1 + m.b * x2, 26),
  mod(m.c * x1 + m.d * x2, 26),
];

/**
 * La matrice de déchiffrement : l'inverse du déterminant multiplie la
 * comatrice [[d, −b], [−c, a]].
 */
export function hillInverse(m: MatriceHill): MatriceHill | null {
  const inv = inverseModulaire(determinantHill(m), 26);
  if (inv === null) return null;
  return {
    a: mod(inv * m.d, 26),
    b: mod(-inv * m.b, 26),
    c: mod(-inv * m.c, 26),
    d: mod(inv * m.a, 26),
  };
}

/** Chiffre un texte de longueur paire, lettre par paire de lettres. */
export function hillChiffrer(texte: string, m: MatriceHill): string {
  let sortie = '';
  for (let i = 0; i < texte.length; i += 2) {
    const [y1, y2] = hillAppliquer(m, versNombre(texte[i]), versNombre(texte[i + 1]));
    sortie += versLettre(y1) + versLettre(y2);
  }
  return sortie;
}

export function hillDechiffrer(texte: string, m: MatriceHill): string {
  const inv = hillInverse(m);
  if (inv === null) return '';
  return hillChiffrer(texte, inv);
}

/** Une matrice inversible modulo 26, aux coefficients lisibles. */
export function matriceHillAleatoire(): MatriceHill {
  for (;;) {
    const m = { a: entier(2, 25), b: entier(1, 25), c: entier(2, 25), d: entier(1, 25) };
    const det = determinantHill(m);
    // On écarte le déterminant 1 : trop particulier, l'inverse serait la comatrice seule.
    if (estInversibleHill(m) && det !== 1 && m.a !== m.c && m.b !== m.d) return m;
  }
}

/** Écriture KaTeX d'un système de congruences à deux lignes. */
export const texSystemeHill = (m: MatriceHill, gauche: string, droite: string): string =>
  `\\begin{cases} ${gauche}_1 \\equiv ${m.a}${droite}_1 + ${m.b}${droite}_2 \\pmod{26} \\\\ ${gauche}_2 \\equiv ${m.c}${droite}_1 + ${m.d}${droite}_2 \\pmod{26} \\end{cases}`;

/* ================================================================
   Décomposition, indicatrice d'Euler
================================================================ */

export const PREMIERS = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71] as const;

export const estPremier = (n: number): boolean => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};

/** La décomposition en facteurs premiers, sous forme de paires [premier, exposant]. */
export function decomposer(n: number): [number, number][] {
  const facteurs: [number, number][] = [];
  let reste = n;
  for (let d = 2; d * d <= reste; d++) {
    let e = 0;
    while (reste % d === 0) {
      reste /= d;
      e++;
    }
    if (e > 0) facteurs.push([d, e]);
  }
  if (reste > 1) facteurs.push([reste, 1]);
  return facteurs;
}

/** Deux premiers distincts dont le produit reste dans l'intervalle voulu. */
export function deuxPremiers(minProduit: number, maxProduit: number): [number, number] {
  for (;;) {
    const [p, q] = melanger(PREMIERS).slice(0, 2);
    const n = p * q;
    if (p !== q && n >= minProduit && n <= maxProduit) return p < q ? [p, q] : [q, p];
  }
}

/* ================================================================
   RSA
================================================================ */

export interface CleRsa {
  p: number;
  q: number;
  n: number;
  phi: number;
  e: number;
  d: number;
}

const ppcm = (a: number, b: number): number => (a * b) / pgcd(a, b);

/** Une clé RSA complète, à partir de deux premiers tirés dans l'intervalle donné. */
export function genererRsa(minN = 100, maxN = 700): CleRsa {
  for (;;) {
    const [p, q] = deuxPremiers(minN, maxN);
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    // Un exposant public ni trop petit ni égal à son propre inverse.
    // On tire e au hasard plutôt que d'énumérer tous les inversibles :
    // calculer l'inverse de chacun d'eux coûterait des milliers de Bézout.
    const e = entier(3, Math.floor(phi / 2));
    if (pgcd(e, phi) !== 1) continue;
    const d = inverseModulaire(e, phi);
    if (d === null || d === e) continue;
    // Si e ≡ 1 modulo ppcm(p − 1, q − 1), le chiffrement laisse TOUS les
    // messages inchangés : la clé serait valide mais l'exercice sans intérêt.
    const lambda = ppcm(p - 1, q - 1);
    if (mod(e, lambda) === 1 % lambda) continue;
    return { p, q, n, phi, e, d };
  }
}

export const rsaChiffrer = (m: number, cle: Pick<CleRsa, 'e' | 'n'>): number => puissanceMod(m, cle.e, cle.n);
export const rsaDechiffrer = (c: number, cle: Pick<CleRsa, 'd' | 'n'>): number => puissanceMod(c, cle.d, cle.n);

/**
 * Un message clair utilisable : premier avec n, et dont le chiffré diffère
 * du clair. Après un nombre borné d'essais on relâche la seconde condition,
 * pour qu'aucune clé ne puisse faire boucler la fonction indéfiniment.
 */
export function messageRsa(cle: CleRsa, min = 2): number {
  let repli = 0;
  for (let essai = 0; essai < 400; essai++) {
    const m = entier(min, cle.n - 2);
    if (pgcd(m, cle.n) !== 1) continue;
    repli = m;
    if (rsaChiffrer(m, cle) !== m) return m;
  }
  if (repli !== 0) return repli;
  // Dernier recours : le plus petit entier premier avec n.
  for (let m = min; m < cle.n; m++) if (pgcd(m, cle.n) === 1) return m;
  return min;
}

/**
 * Retrouver p et q à partir de n et φ(n).
 * On sait que p + q = n − φ(n) + 1 et p q = n : p et q sont donc les racines
 * de X² − S X + n, que l'on obtient par le discriminant.
 */
export function retrouverPQ(n: number, phi: number): [number, number] | null {
  const s = n - phi + 1;
  const delta = s * s - 4 * n;
  if (delta < 0) return null;
  const racine = Math.round(Math.sqrt(delta));
  if (racine * racine !== delta) return null;
  const p = (s - racine) / 2;
  const q = (s + racine) / 2;
  return Number.isInteger(p) && Number.isInteger(q) ? [p, q] : null;
}

/* ================================================================
   Ordre d'un élément, générateurs
================================================================ */

/** La liste des puissances successives de a modulo n, jusqu'au retour à 1. */
export function sousGroupe(a: number, n: number): number[] {
  const vus: number[] = [];
  let x = mod(a, n);
  for (let k = 0; k < n; k++) {
    vus.push(x);
    if (x === 1) break;
    x = mod(x * a, n);
  }
  return vus;
}

/** L'ordre de a dans (Z/nZ)ˣ : le plus petit k > 0 tel que a^k ≡ 1. */
export function ordreDe(a: number, n: number): number | null {
  if (pgcd(a, n) !== 1) return null;
  let x = mod(a, n);
  for (let k = 1; k <= n; k++) {
    if (x === 1) return k;
    x = mod(x * a, n);
  }
  return null;
}

/** Les générateurs de (Z/nZ)ˣ : les éléments dont l'ordre vaut φ(n). */
export function generateursDe(n: number): number[] {
  const phi = indicatriceEuler(n);
  return inversiblesDe(n).filter((a) => ordreDe(a, n) === phi);
}

export const estCyclique = (n: number): boolean => generateursDe(n).length > 0;

/* ================================================================
   Diffie-Hellman
================================================================ */

export interface EchangeDH {
  p: number;
  g: number;
  a: number;
  b: number;
  /** La valeur publiée par Alice : g^a mod p. */
  A: number;
  /** La valeur publiée par Bob : g^b mod p. */
  B: number;
  secret: number;
}

export function diffieHellman(p: number, g: number, a: number, b: number): EchangeDH {
  const A = puissanceMod(g, a, p);
  const B = puissanceMod(g, b, p);
  return { p, g, a, b, A, B, secret: puissanceMod(A, b, p) };
}

/** Des premiers petits, pour lesquels un générateur se calcule de tête. */
export const PREMIERS_DH = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43] as const;

/** Un échange complet, avec un générateur et des aléas non triviaux. */
export function echangeAleatoire(): EchangeDH {
  for (;;) {
    const p = choisir(PREMIERS_DH);
    const g = choisir(generateursDe(p));
    const a = entier(3, p - 2);
    const b = entier(3, p - 2);
    const e = diffieHellman(p, g, a, b);
    // On écarte les cas dégénérés où le secret vaut 1 ou coïncide avec g.
    if (a !== b && e.secret !== 1 && e.secret !== g && e.A !== e.B) return e;
  }
}

/* ================================================================
   Attaque RSA par module commun
================================================================ */

export interface ModuleCommun {
  n: number;
  eA: number;
  eB: number;
  m: number;
  cA: number;
  cB: number;
  /** u × eA + v × eB = 1 */
  u: number;
  v: number;
}

/**
 * Deux exposants publics premiers entre eux sur le même module : Bézout
 * donne u et v tels que u eA + v eB = 1, d'où m = cA^u × cB^v.
 *
 * Le couple (u, v) n'est pas unique — on peut toujours ajouter un multiple
 * de eB à u en retranchant le multiple correspondant à v. On le normalise
 * donc : u est pris entre 1 et eB − 1, ce qui le détermine complètement et
 * force v à être négatif. Une question posée sur u a ainsi une seule réponse.
 */
export function moduleCommun(): ModuleCommun {
  for (;;) {
    const [p, q] = deuxPremiers(200, 900);
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    const inversibles = inversiblesDe(phi).filter((x) => x > 2 && x < 60);
    if (inversibles.length < 2) continue;
    const [eA, eB] = melanger(inversibles).slice(0, 2);
    if (pgcd(eA, eB) !== 1) continue;

    // Bézout sur eA et eB, par l'algorithme étendu, écrit ici directement.
    let [r0, r1] = [eA, eB];
    let [u0, u1] = [1, 0];
    let [v0, v1] = [0, 1];
    while (r1 !== 0) {
      const k = Math.floor(r0 / r1);
      [r0, r1] = [r1, r0 - k * r1];
      [u0, u1] = [u1, u0 - k * u1];
      [v0, v1] = [v1, v0 - k * v1];
    }
    if (r0 !== 1) continue;

    // Normalisation : u dans [1 ; eB − 1], d'où v négatif et unique.
    const u = mod(u0, eB) === 0 ? eB : mod(u0, eB);
    const v = (1 - u * eA) / eB;
    if (!Number.isInteger(v) || u * eA + v * eB !== 1) continue;

    const m = entier(2, n - 2);
    if (pgcd(m, n) !== 1) continue;
    return {
      n,
      eA,
      eB,
      m,
      cA: puissanceMod(m, eA, n),
      cB: puissanceMod(m, eB, n),
      u,
      v,
    };
  }
}

/** a^k modulo n, avec k éventuellement négatif : on passe alors par l'inverse. */
export function puissanceRelative(a: number, k: number, n: number): number {
  if (k >= 0) return puissanceMod(a, k, n);
  const inv = inverseModulaire(a, n);
  if (inv === null) return 0;
  return puissanceMod(inv, -k, n);
}
