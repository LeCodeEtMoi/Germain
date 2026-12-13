/**
 * Outils pour les exercices de Sixième sur les nombres entiers et décimaux.
 *
 * Règle de base : un nombre décimal n'est JAMAIS manipulé comme un flottant.
 * On le garde sous la forme « un entier + un nombre de décimales » (type Decimal),
 * si bien que 0,1 + 0,2 ne peut pas donner 0,30000000000000004.
 * La conversion en nombre JavaScript n'a lieu qu'au tout dernier moment,
 * pour l'affichage ou pour la réponse attendue.
 *
 * L'écriture en lettres suit l'orthographe rectifiée de 1990, celle des manuels
 * d'aujourd'hui : tous les éléments sont reliés par des traits d'union
 * (« deux-mille-trois-cent-quarante-et-un »).
 */
import { choisir, entier, valeurDuTexte } from '@/lib/maths.ts';
import type { ResultatExpression } from '@/lib/reponses.ts';

/* ================================================================
   Nombres décimaux exacts
================================================================ */

/** Un décimal exact : `chiffres / 10^decimales`. Exemple : 12,34 → { chiffres: 1234, decimales: 2 }. */
export interface Decimal {
  chiffres: number;
  decimales: number;
}

export const dec = (chiffres: number, decimales: number): Decimal => ({ chiffres, decimales });

/** Valeur numérique, pour la réponse attendue d'une question. */
export const valeur = (d: Decimal): number => d.chiffres / 10 ** d.decimales;

/** Écriture française : « 12,34 ». Les zéros de fin sont conservés (12,30 reste 12,30). */
export function ecrire(d: Decimal): string {
  const signe = d.chiffres < 0 ? '−' : '';
  const brut = String(Math.abs(d.chiffres)).padStart(d.decimales + 1, '0');
  if (d.decimales === 0) return signe + brut;
  const coupure = brut.length - d.decimales;
  return `${signe}${brut.slice(0, coupure)},${brut.slice(coupure)}`;
}

/** Même écriture, mais pour TeX : la virgule doit être protégée. */
export const ecrireTex = (d: Decimal): string => ecrire(d).replace(',', '{,}').replace('−', '-');

/** Partie entière d'un décimal positif. */
export const partieEntiere = (d: Decimal): number => Math.floor(d.chiffres / 10 ** d.decimales);

/** Les chiffres après la virgule, sous forme de texte (« 34 » pour 12,34). */
export const partieDecimale = (d: Decimal): string =>
  d.decimales === 0 ? '' : String(Math.abs(d.chiffres)).padStart(d.decimales + 1, '0').slice(-d.decimales);

/** Retire les zéros inutiles à la fin : 12,30 → 12,3 ; 5,00 → 5. */
export function reduire(d: Decimal): Decimal {
  let { chiffres, decimales } = d;
  while (decimales > 0 && chiffres % 10 === 0) {
    chiffres /= 10;
    decimales--;
  }
  return { chiffres, decimales };
}

/** Compare deux décimaux : −1, 0 ou 1. Le calcul se fait sur des entiers. */
export function comparer(a: Decimal, b: Decimal): number {
  const d = Math.max(a.decimales, b.decimales);
  const ga = a.chiffres * 10 ** (d - a.decimales);
  const gb = b.chiffres * 10 ** (d - b.decimales);
  return ga === gb ? 0 : ga < gb ? -1 : 1;
}

export const egaux = (a: Decimal, b: Decimal): boolean => comparer(a, b) === 0;

/* ---------- Rangs ---------- */

/** Les rangs d'un nombre, du plus grand au plus petit. */
export const RANGS = [
  { nom: 'centaines de mille', puissance: 5 },
  { nom: 'dizaines de mille', puissance: 4 },
  { nom: 'unités de mille', puissance: 3 },
  { nom: 'centaines', puissance: 2 },
  { nom: 'dizaines', puissance: 1 },
  { nom: 'unités', puissance: 0 },
  { nom: 'dixièmes', puissance: -1 },
  { nom: 'centièmes', puissance: -2 },
  { nom: 'millièmes', puissance: -3 },
] as const;

export type Rang = (typeof RANGS)[number];

export const rangParNom = (nom: string): Rang => RANGS.find((r) => r.nom === nom)!;

/**
 * Le CHIFFRE d'un rang : un seul chiffre, lu dans l'écriture du nombre.
 * Exemple : dans 4 283, le chiffre des centaines est 2.
 */
export function chiffreDuRang(d: Decimal, puissance: number): number {
  const entierEquivalent = Math.abs(d.chiffres);
  const position = d.decimales + puissance; // 0 = chiffre des unités de 10^puissance
  if (position < 0) return 0;
  return Math.floor(entierEquivalent / 10 ** position) % 10;
}

/**
 * Le NOMBRE d'unités d'un rang : tout ce qui est à gauche, ce rang compris.
 * Exemple : dans 4 283, le nombre de centaines est 42 — à ne pas confondre
 * avec le chiffre des centaines, qui vaut 2.
 */
export function nombreDuRang(d: Decimal, puissance: number): number {
  const position = d.decimales + puissance;
  if (position < 0) return 0;
  return Math.floor(Math.abs(d.chiffres) / 10 ** position);
}

/**
 * Arrondi EXACT à `rang` décimales, calculé sur les entiers.
 * Math.round sur un flottant se trompe (Math.round(1.005 * 100) donne 100),
 * alors qu'ici tout reste entier. Règle française : à partir de 5, on monte.
 */
export function arrondirDecimal(d: Decimal, rang: number): Decimal {
  if (d.decimales <= rang) return { chiffres: d.chiffres * 10 ** (rang - d.decimales), decimales: rang };
  const diviseur = 10 ** (d.decimales - rang);
  const q = Math.floor(d.chiffres / diviseur);
  const reste = d.chiffres - q * diviseur;
  return { chiffres: 2 * reste >= diviseur ? q + 1 : q, decimales: rang };
}

/** Arrondi exact à une puissance de 10 entière : 10 pour la dizaine, 100 pour la centaine. */
export function arrondirEntier(n: number, paquet: number): number {
  const q = Math.floor(n / paquet);
  const reste = n - q * paquet;
  return (2 * reste >= paquet ? q + 1 : q) * paquet;
}

/** Vrai si le chiffre qui suit la coupure est un 5 suivi uniquement de zéros : cas limite à éviter. */
export function estPileAuMilieu(d: Decimal, rang: number): boolean {
  if (d.decimales <= rang) return false;
  const diviseur = 10 ** (d.decimales - rang);
  return 2 * (d.chiffres - Math.floor(d.chiffres / diviseur) * diviseur) === diviseur;
}

/* ================================================================
   Écriture en lettres (orthographe rectifiée de 1990)
================================================================ */

const UNITES = [
  'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
  'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize',
  'dix-sept', 'dix-huit', 'dix-neuf',
];

const DIZAINES: Record<number, string> = {
  2: 'vingt',
  3: 'trente',
  4: 'quarante',
  5: 'cinquante',
  6: 'soixante',
  8: 'quatre-vingt',
};

/**
 * Un entier de 0 à 99 en lettres.
 * `suivi` : vrai si un autre mot-nombre suit (« mille »). Dans ce cas
 * « quatre-vingts » perd son s : 80 → quatre-vingts, mais 80 000 → quatre-vingt-mille.
 */
function sousCent(n: number, suivi: boolean): string {
  if (n < 20) return UNITES[n];
  const d = Math.floor(n / 10);
  const u = n % 10;

  // 70 à 79 et 90 à 99 se construisent sur soixante et quatre-vingt.
  if (d === 7 || d === 9) {
    if (d === 7 && u === 1) return 'soixante-et-onze'; // 91 se dit quatre-vingt-onze, sans « et »
    return `${d === 7 ? 'soixante' : 'quatre-vingt'}-${UNITES[10 + u]}`;
  }

  if (u === 0) return d === 8 && !suivi ? 'quatre-vingts' : DIZAINES[d];
  if (u === 1 && d !== 8) return `${DIZAINES[d]}-et-un`; // 81 se dit quatre-vingt-un, sans « et »
  return `${DIZAINES[d]}-${UNITES[u]}`;
}

/** Un entier de 0 à 999 en lettres. `suivi` joue le même rôle que ci-dessus, pour « cents ». */
function sousMille(n: number, suivi: boolean): string {
  if (n < 100) return sousCent(n, suivi);
  const c = Math.floor(n / 100);
  const reste = n % 100;
  // « cent » prend un s s'il est multiplié ET que rien ne le suit.
  const cents = c === 1 ? 'cent' : `${UNITES[c]}-cent${reste === 0 && !suivi ? 's' : ''}`;
  return reste === 0 ? cents : `${cents}-${sousCent(reste, suivi)}`;
}

/** Un entier de 0 à 999 999 en lettres, orthographe rectifiée (traits d'union partout). */
export function enLettres(n: number): string {
  if (n < 0) return `moins-${enLettres(-n)}`;
  if (n < 1000) return sousMille(n, false);
  const milliers = Math.floor(n / 1000);
  const reste = n % 1000;
  // « mille » est invariable, et on ne dit pas « un-mille ».
  const tete = milliers === 1 ? 'mille' : `${sousMille(milliers, true)}-mille`;
  return reste === 0 ? tete : `${tete}-${sousMille(reste, false)}`;
}

/* ================================================================
   Tirages
================================================================ */

/** Un entier dont aucun chiffre n'est nul au-delà du premier, pour éviter les cas ambigus. */
export function entierAleatoire(nbChiffres: number): number {
  let n = entier(1, 9);
  for (let i = 1; i < nbChiffres; i++) n = n * 10 + entier(0, 9);
  return n;
}

/** Un décimal au hasard : partie entière de `chiffresEntiers` chiffres, puis `decimales` décimales. */
export function decimalAleatoire(chiffresEntiers: number, decimales: number): Decimal {
  for (;;) {
    const d = dec(entierAleatoire(chiffresEntiers + decimales), decimales);
    // On écarte les nombres qui se terminent par 0 : leur écriture prête à discussion.
    if (decimales === 0 || d.chiffres % 10 !== 0) return d;
  }
}

/** Mélange une liste en garantissant que l'ordre change. */
export function melangerVraiment<T>(liste: readonly T[]): T[] {
  if (liste.length < 2) return [...liste];
  for (;;) {
    const copie = [...liste];
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    if (copie.some((v, i) => v !== liste[i])) return copie;
  }
}

/** Choisit au hasard un rang parmi les puissances proposées. */
export const rangAleatoire = (puissances: number[]): Rang =>
  RANGS.find((r) => r.puissance === choisir(puissances))!;

/* ================================================================
   Vérificateurs de réponse
================================================================ */

/** Les nombres d'une saisie, dans l'ordre où ils sont écrits. Sépare sur <, >, ; et les espaces. */
function lireListe(saisie: string): number[] | null {
  const morceaux = saisie
    .replace(/[<>;]/g, ' ')
    .split(/\s+/)
    .filter((m) => m !== '');
  if (morceaux.length === 0) return null;
  const nombres = morceaux.map(valeurDuTexte);
  return nombres.some((v) => v === null) ? null : (nombres as number[]);
}

/**
 * Vérifie qu'une liste de décimaux est recopiée dans le bon ordre.
 * Tolérant sur les séparateurs : « 1,2 < 3,4 », « 1,2 ; 3,4 » ou « 1,2 3,4 ».
 */
export function verifierRangement(attendu: Decimal[]) {
  const cible = attendu.map(valeur);
  return (saisie: string): ResultatExpression => {
    const lus = lireListe(saisie);
    if (lus === null) {
      return { ok: false, incompris: 'Écris les nombres séparés par des espaces ou par le signe <.' };
    }
    if (lus.length !== cible.length) {
      return {
        ok: false,
        incompris: `Il faut les ${cible.length} nombres de la liste ; tu en as écrit ${lus.length}.`,
      };
    }
    if (lus.every((v, i) => Math.abs(v - cible[i]) < 1e-9)) return { ok: true };
    const memesNombres =
      [...lus].sort((a, b) => a - b).every((v, i) => Math.abs(v - [...cible].sort((a, b) => a - b)[i]) < 1e-9);
    return {
      ok: false,
      indice: memesNombres
        ? "Ce sont bien les bons nombres, mais ils ne sont pas dans l'ordre demandé."
        : "Un des nombres que tu as écrits n'est pas dans la liste de départ.",
    };
  };
}

/** Vérifie qu'un nombre est strictement compris entre deux bornes. Toute réponse qui convient est acceptée. */
export function verifierStrictementEntre(a: Decimal, b: Decimal) {
  const min = Math.min(valeur(a), valeur(b));
  const max = Math.max(valeur(a), valeur(b));
  return (saisie: string): ResultatExpression => {
    const v = valeurDuTexte(saisie);
    if (v === null) {
      return { ok: false, incompris: `Je n'ai pas compris « ${saisie.trim()} » : écris un nombre, par exemple 3,5.` };
    }
    if (v > min && v < max) return { ok: true };
    return {
      ok: false,
      indice:
        v === min || v === max
          ? 'Ton nombre est égal à une des deux bornes : il doit être strictement entre les deux.'
          : 'Ton nombre est en dehors de l’intervalle demandé.',
    };
  };
}

/** Vérifie une écriture décimale exacte : 3,50 et 3,5 sont acceptés, 3,05 non. */
export function verifierDecimal(attendu: Decimal) {
  const cible = valeur(attendu);
  return (saisie: string): ResultatExpression => {
    const v = valeurDuTexte(saisie);
    if (v === null) {
      return { ok: false, incompris: `Je n'ai pas compris « ${saisie.trim()} » : écris un nombre, par exemple 3,5.` };
    }
    return Math.abs(v - cible) < 1e-9 ? { ok: true } : { ok: false };
  };
}
