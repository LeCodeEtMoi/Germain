/**
 * Outils pour le chapitre « Les quatre opérations » (Ex_11_6 à Ex_20_6).
 *
 * Comme pour _nombres.ts, aucun calcul n'est fait en virgule flottante :
 * les décimaux restent des entiers mis à l'échelle.
 */
import { entier } from '@/lib/maths.ts';
import { dec, reduire, type Decimal } from './_nombres.ts';

/* ================================================================
   Opérations exactes sur les décimaux
================================================================ */

/** Met deux décimaux au même nombre de décimales. */
function aligner(a: Decimal, b: Decimal): [number, number, number] {
  const d = Math.max(a.decimales, b.decimales);
  return [a.chiffres * 10 ** (d - a.decimales), b.chiffres * 10 ** (d - b.decimales), d];
}

export function ajouter(a: Decimal, b: Decimal): Decimal {
  const [x, y, d] = aligner(a, b);
  return { chiffres: x + y, decimales: d };
}

export function soustraire(a: Decimal, b: Decimal): Decimal {
  const [x, y, d] = aligner(a, b);
  return { chiffres: x - y, decimales: d };
}

/** Le produit exact : les décimales s'additionnent, les chiffres se multiplient. */
export const multiplierDecimaux = (a: Decimal, b: Decimal): Decimal => ({
  chiffres: a.chiffres * b.chiffres,
  decimales: a.decimales + b.decimales,
});

export const multiplierParEntier = (a: Decimal, k: number): Decimal => ({
  chiffres: a.chiffres * k,
  decimales: a.decimales,
});

/* ================================================================
   Division euclidienne
================================================================ */

export interface Division {
  dividende: number;
  diviseur: number;
  quotient: number;
  reste: number;
}

export function divisionEuclidienne(dividende: number, diviseur: number): Division {
  const quotient = Math.floor(dividende / diviseur);
  return { dividende, diviseur, quotient, reste: dividende - quotient * diviseur };
}

/** Un dividende et un diviseur dont la division ne tombe PAS juste. */
export function divisionAvecReste(minDiviseur = 3, maxDiviseur = 19): Division {
  for (;;) {
    const diviseur = entier(minDiviseur, maxDiviseur);
    const dividende = entier(diviseur * 4, diviseur * 60);
    const d = divisionEuclidienne(dividende, diviseur);
    if (d.reste !== 0) return d;
  }
}

/* ================================================================
   Divisibilité
================================================================ */

export const DIVISEURS = [2, 3, 5, 9, 10] as const;
export type Diviseur = (typeof DIVISEURS)[number];

export const estDivisiblePar = (n: number, d: number): boolean => n % d === 0;

export const sommeDesChiffres = (n: number): number =>
  String(Math.abs(n))
    .split('')
    .reduce((s, c) => s + Number(c), 0);

/** Le critère de divisibilité, en toutes lettres. */
export const CRITERES: Record<Diviseur, string> = {
  2: 'le chiffre des unités est 0, 2, 4, 6 ou 8',
  3: 'la somme de ses chiffres est dans la table de 3',
  5: 'le chiffre des unités est 0 ou 5',
  9: 'la somme de ses chiffres est dans la table de 9',
  10: 'le chiffre des unités est 0',
};

/* ================================================================
   Priorités opératoires
================================================================ */

export interface Calcul {
  /** L'expression telle qu'elle s'écrit, par exemple « 7 + 3 × 4 ». */
  texte: string;
  resultat: number;
  /** Les étapes, dans l'ordre où on les effectue. */
  etapes: string[];
}

/** a + b × c : la multiplication passe devant. */
export function calculPrioriteSimple(): Calcul {
  const a = entier(3, 40);
  const b = entier(2, 9);
  const c = entier(2, 9);
  return {
    texte: `${a} + ${b} × ${c}`,
    resultat: a + b * c,
    etapes: [`${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`],
  };
}

/** (a + b) × c : les parenthèses passent devant. */
export function calculParentheses(): Calcul {
  const a = entier(3, 20);
  const b = entier(2, 20);
  const c = entier(2, 9);
  return {
    texte: `(${a} + ${b}) × ${c}`,
    resultat: (a + b) * c,
    etapes: [`${a} + ${b} = ${a + b}`, `${a + b} × ${c} = ${(a + b) * c}`],
  };
}

/** a × b − c × d : deux multiplications, puis la soustraction. */
export function calculDeuxProduits(): Calcul {
  const a = entier(4, 12);
  const b = entier(3, 9);
  let c = entier(2, 9);
  let d = entier(2, 9);
  while (c * d >= a * b) {
    c = entier(2, 9);
    d = entier(2, 9);
  }
  return {
    texte: `${a} × ${b} − ${c} × ${d}`,
    resultat: a * b - c * d,
    etapes: [`${a} × ${b} = ${a * b}`, `${c} × ${d} = ${c * d}`, `${a * b} − ${c * d} = ${a * b - c * d}`],
  };
}

/* ================================================================
   Multiplications mentales par 0,1 — 0,5 — 0,25
================================================================ */

export const RACCOURCIS = [
  { facteur: dec(1, 1), texte: '0,1', equivaut: 'diviser par 10' },
  { facteur: dec(5, 1), texte: '0,5', equivaut: 'prendre la moitié' },
  { facteur: dec(25, 2), texte: '0,25', equivaut: 'prendre le quart' },
  { facteur: dec(2, 2), texte: '0,02', equivaut: 'diviser par 100 puis doubler' },
] as const;

/** Multiplier par un de ces facteurs, en gardant un résultat propre. */
export const appliquerRaccourci = (n: Decimal, facteur: Decimal): Decimal =>
  reduire(multiplierDecimaux(n, facteur));
