/**
 * Outils pour le chapitre « Fractions » (Ex_21_6 à Ex_30_6).
 *
 * Même principe que _nombres.ts et _calculs.ts : aucun calcul n'est confié
 * aux flottants. Une fraction reste un couple d'entiers, et la comparaison
 * se fait par produits en croix, jamais en divisant.
 */
import { entier, choisir } from '@/lib/maths.ts';
import type { ResultatExpression } from '@/lib/reponses.ts';
import { dec, type Decimal } from './_nombres.ts';

/* ================================================================
   Le type Fraction et ses opérations exactes
================================================================ */

/** Une fraction exacte. Le dénominateur est toujours strictement positif. */
export interface Fraction {
  num: number;
  den: number;
}

export const frac = (num: number, den: number): Fraction =>
  den < 0 ? { num: -num, den: -den } : { num, den };

export function pgcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) [a, b] = [b, a % b];
  return a === 0 ? 1 : a;
}

export const ppcm = (a: number, b: number): number => Math.abs(a * b) / pgcd(a, b);

/** La forme irréductible : 18/24 devient 3/4. */
export function simplifier(f: Fraction): Fraction {
  const g = pgcd(f.num, f.den);
  return frac(f.num / g, f.den / g);
}

export const estIrreductible = (f: Fraction): boolean => pgcd(f.num, f.den) === 1;

/** Valeur numérique — réservée à l'affichage et aux réponses attendues. */
export const valeurF = (f: Fraction): number => f.num / f.den;

/** Égalité exacte, par produits en croix : 3/4 et 6/8 sont égales. */
export const egalesF = (a: Fraction, b: Fraction): boolean => a.num * b.den === b.num * a.den;

/** −1, 0 ou 1 selon que a est plus petite, égale ou plus grande que b. */
export const comparerF = (a: Fraction, b: Fraction): number => Math.sign(a.num * b.den - b.num * a.den);

export const ajouterF = (a: Fraction, b: Fraction): Fraction =>
  frac(a.num * b.den + b.num * a.den, a.den * b.den);

export const soustraireF = (a: Fraction, b: Fraction): Fraction =>
  frac(a.num * b.den - b.num * a.den, a.den * b.den);

export const multiplierF = (a: Fraction, b: Fraction): Fraction => frac(a.num * b.num, a.den * b.den);

/** La partie entière, c'est-à-dire le plus grand entier inférieur ou égal. */
export const partieEntiereF = (f: Fraction): number => Math.floor(f.num / f.den);

/* ================================================================
   Écritures
================================================================ */

/** Écriture TeX : \dfrac{3}{4}, ou simplement 3 si le dénominateur vaut 1. */
export const texF = (f: Fraction): string =>
  f.den === 1 ? String(f.num) : `\\dfrac{${f.num}}{${f.den}}`;

/** Écriture en ligne, pour une phrase : « 3/4 ». */
export const texteF = (f: Fraction): string => (f.den === 1 ? String(f.num) : `${f.num}/${f.den}`);

/** Le nom du dénominateur, quand il en a un en français. */
const NOMS: Record<number, [string, string]> = {
  2: ['demi', 'demis'],
  3: ['tiers', 'tiers'],
  4: ['quart', 'quarts'],
  5: ['cinquième', 'cinquièmes'],
  6: ['sixième', 'sixièmes'],
  8: ['huitième', 'huitièmes'],
  9: ['neuvième', 'neuvièmes'],
  10: ['dixième', 'dixièmes'],
  12: ['douzième', 'douzièmes'],
  100: ['centième', 'centièmes'],
};

/** « trois quarts », quand le dénominateur a un nom usuel ; sinon null. */
export function enMots(f: Fraction): string | null {
  const nom = NOMS[f.den];
  if (!nom) return null;
  return `${f.num} ${f.num > 1 ? nom[1] : nom[0]}`;
}

/* ================================================================
   Passage à l'écriture décimale, quand elle existe
================================================================ */

/** Vrai si la fraction a une écriture décimale exacte (dénominateur en 2^a × 5^b). */
export function aUneEcritureDecimale(f: Fraction): boolean {
  let d = simplifier(f).den;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  return d === 1;
}

/**
 * L'écriture décimale exacte, sous forme de Decimal (entier mis à l'échelle).
 * Renvoie null si la fraction n'en a pas.
 */
export function versDecimal(f: Fraction): Decimal | null {
  if (!aUneEcritureDecimale(f)) return null;
  const s = simplifier(f);
  let decimales = 0;
  let num = s.num;
  let den = s.den;
  while (den !== 1) {
    num *= 10;
    decimales++;
    const g = pgcd(num, den);
    num /= g;
    den /= g;
  }
  return dec(num, decimales);
}

/* ================================================================
   Lecture d'une saisie
================================================================ */

/** Lit « 3/4 », « 3 / 4 », « −3/4 » ou un entier. Renvoie null si incompréhensible. */
export function lireFraction(saisie: string): Fraction | null {
  const t = saisie
    .trim()
    .replace(/−/g, '-') // le signe moins typographique
    .replace(/\s+/g, '')
    .replace(/,/g, '.');
  if (t === '') return null;

  const barre = t.match(/^(-?\d+)\/(-?\d+)$/);
  if (barre) {
    const den = Number(barre[2]);
    if (den === 0) return null;
    return frac(Number(barre[1]), den);
  }

  const entierSeul = t.match(/^-?\d+$/);
  if (entierSeul) return frac(Number(t), 1);

  // Une écriture décimale est une réponse légitime : 0,75 vaut bien 3/4.
  const decimalSaisi = t.match(/^(-?)(\d*)\.(\d+)$/);
  if (decimalSaisi) {
    const [, signe, avant, apres] = decimalSaisi;
    const chiffres = Number(`${avant || '0'}${apres}`);
    return frac((signe === '-' ? -1 : 1) * chiffres, 10 ** apres.length);
  }

  return null;
}

/**
 * Vérifie une fraction par sa VALEUR : 3/4, 6/8 et 0,75 sont acceptés.
 * À utiliser quand plusieurs écritures sont également correctes.
 */
export function verifierFractionValeur(attendu: Fraction) {
  return (saisie: string): ResultatExpression => {
    const f = lireFraction(saisie);
    if (f === null) {
      return {
        ok: false,
        incompris: `Je n'ai pas compris « ${saisie.trim()} » : écris une fraction avec une barre, par exemple 3/4.`,
      };
    }
    return egalesF(f, attendu) ? { ok: true } : { ok: false };
  };
}

/**
 * Vérifie une fraction par son ÉCRITURE : seule la forme demandée est acceptée.
 * Si la saisie est une fraction égale mais pas celle attendue, on le dit.
 */
export function verifierFractionExacte(attendu: Fraction, indiceSiEgale?: string) {
  return (saisie: string): ResultatExpression => {
    const f = lireFraction(saisie);
    if (f === null) {
      return {
        ok: false,
        incompris: `Je n'ai pas compris « ${saisie.trim()} » : écris une fraction avec une barre, par exemple 3/4.`,
      };
    }
    if (f.num === attendu.num && f.den === attendu.den) return { ok: true };
    if (egalesF(f, attendu) && indiceSiEgale) return { ok: false, indice: indiceSiEgale };
    return { ok: false };
  };
}

/* ================================================================
   Tirages
================================================================ */

/** Des dénominateurs courants en Sixième, qui donnent des figures lisibles. */
export const DENOMINATEURS = [3, 4, 5, 6, 8, 9, 10, 12] as const;

/** Une fraction inférieure à 1, non simplifiable si `irreductible`. */
export function fractionPropre(irreductible = false, denominateurs: readonly number[] = DENOMINATEURS): Fraction {
  for (;;) {
    const den = choisir(denominateurs);
    const num = entier(1, den - 1);
    const f = frac(num, den);
    if (!irreductible || estIrreductible(f)) return f;
  }
}

/** Une fraction supérieure à 1, du type 7/4. */
export function fractionImpropre(denominateurs: readonly number[] = DENOMINATEURS): Fraction {
  for (;;) {
    const den = choisir(denominateurs);
    const num = entier(den + 1, den * 4);
    if (num % den !== 0) return frac(num, den);
  }
}

/** Une fraction volontairement simplifiable : on part de l'irréductible qu'on amplifie. */
export function fractionAmplifiee(facteurMax = 6): { fraction: Fraction; reduite: Fraction; facteur: number } {
  const reduite = fractionPropre(true);
  const facteur = entier(2, facteurMax);
  return { fraction: frac(reduite.num * facteur, reduite.den * facteur), reduite, facteur };
}

/** Prendre les a/b d'une quantité, en garantissant un résultat entier. */
export function quantiteDivisible(f: Fraction, min: number, max: number): number {
  const pas = f.den;
  const premier = Math.ceil(min / pas);
  const dernier = Math.floor(max / pas);
  return entier(premier, dernier) * pas;
}

export const fractionDeQuantite = (f: Fraction, n: number): number => (n / f.den) * f.num;
