/**
 * Outils pour le chapitre « Proportionnalité » (Ex_31_6 à Ex_40_6).
 *
 * Comme dans les chapitres précédents, rien n'est calculé en virgule
 * flottante : les prix sont des centimes, les coefficients des fractions
 * exactes, et la conversion en nombre n'a lieu qu'au moment de l'affichage
 * ou de la réponse attendue.
 */
import { choisir, entier } from '@/lib/maths.ts';
import { dec, reduire, type Decimal } from './_nombres.ts';
import { frac, simplifier, type Fraction } from './_fractions.ts';

/* ================================================================
   Tableaux de proportionnalité
================================================================ */

/** Une colonne d'un tableau : une grandeur et son image. */
export interface Colonne {
  haut: number;
  bas: number;
}

/**
 * Un tableau de proportionnalité à coefficient entier ou décimal exact.
 * `coefficient` est la fraction bas/haut, toujours sous forme irréductible.
 */
export interface Tableau {
  colonnes: Colonne[];
  coefficient: Fraction;
}

/** Vrai si toutes les colonnes partagent le même rapport bas/haut. */
export function estProportionnel(colonnes: Colonne[]): boolean {
  if (colonnes.length < 2) return true;
  const [a] = colonnes;
  return colonnes.every((c) => c.bas * a.haut === a.bas * c.haut);
}

/** Construit un tableau proportionnel de `n` colonnes, de coefficient donné. */
export function tableauProportionnel(coefficient: Fraction, hauts: number[]): Tableau {
  return {
    colonnes: hauts.map((h) => ({ haut: h, bas: (h * coefficient.num) / coefficient.den })),
    coefficient: simplifier(coefficient),
  };
}

/**
 * Des antécédents tous divisibles par le dénominateur du coefficient :
 * toutes les images sont alors des entiers.
 */
export function hautsCompatibles(den: number, combien: number, maxMultiple = 12): number[] {
  const vus = new Set<number>();
  while (vus.size < combien) vus.add(entier(1, maxMultiple) * den);
  return [...vus].sort((a, b) => a - b);
}

/**
 * Casse la proportionnalité d'une seule colonne, sans la rendre grossière.
 * Renvoie aussi l'indice de la colonne modifiée, pour que la correction puisse
 * la désigner sans avoir à la redécouvrir.
 */
export function casserUneColonne(t: Tableau): { colonnes: Colonne[]; index: number } {
  const index = entier(0, t.colonnes.length - 1);
  const originale = t.colonnes[index].bas;
  let ecart = choisir([-3, -2, -1, 1, 2, 3]);
  // La valeur fausse doit rester strictement positive, sinon le tableau devient absurde.
  while (originale + ecart < 1) ecart = choisir([1, 2, 3]);
  return {
    colonnes: t.colonnes.map((c, k) => (k === index ? { ...c, bas: originale + ecart } : c)),
    index,
  };
}

/* ================================================================
   Pourcentages
================================================================ */

export const POURCENTAGES_USUELS = [
  { taux: 50, equivaut: 'la moitié', diviseur: 2 },
  { taux: 25, equivaut: 'le quart', diviseur: 4 },
  { taux: 10, equivaut: 'le dixième', diviseur: 10 },
  { taux: 20, equivaut: 'le cinquième', diviseur: 5 },
] as const;

/** t % de n, exact quand 100 divise t × n. */
export const pourcentageDe = (taux: number, n: number): number => (n * taux) / 100;

/** Une quantité pour laquelle `taux` % tombe juste. */
export function quantitePourTaux(taux: number, min: number, max: number): number {
  const pas = 100 / pgcdSimple(taux, 100);
  const premier = Math.ceil(min / pas);
  const dernier = Math.floor(max / pas);
  return entier(premier, dernier) * pas;
}

function pgcdSimple(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

/* ================================================================
   Échelles
================================================================ */

export interface Echelle {
  /** Une échelle 1/n : 1 cm sur le plan représente n cm en vrai. */
  n: number;
}

/** La longueur réelle, en centimètres, d'un segment de `cmPlan` cm. */
export const longueurReelle = (e: Echelle, cmPlan: number): number => cmPlan * e.n;

/** La longueur sur le plan, en centimètres, d'une longueur réelle en cm. */
export const longueurPlan = (e: Echelle, cmReels: number): number => cmReels / e.n;

/** Convertit des centimètres en mètres, de façon exacte. */
export const cmVersM = (cm: number): Decimal => reduire(dec(cm, 2));

/** Convertit des centimètres en kilomètres, de façon exacte. */
export const cmVersKm = (cm: number): Decimal => reduire(dec(cm, 5));

/* ================================================================
   Vitesse
================================================================ */

/**
 * Un trajet à vitesse constante. Les durées sont en minutes, les distances
 * en mètres : tout reste entier tant que la vitesse est un nombre rond de
 * mètres par minute.
 */
export interface Trajet {
  metresParMinute: number;
  minutes: number;
}

export const distanceParcourue = (t: Trajet): number => t.metresParMinute * t.minutes;

/** La vitesse en km/h, exacte, à partir des mètres par minute. */
export const kmParHeure = (metresParMinute: number): Decimal =>
  reduire(dec(metresParMinute * 60, 3));

/* ================================================================
   Tirages communs
================================================================ */

/** Un coefficient simple : entier, ou décimal à une décimale. */
export function coefficientSimple(): Fraction {
  return choisir([
    () => frac(entier(2, 12), 1),
    () => frac(entier(3, 29), 2),
    () => frac(entier(3, 49), 4),
    () => frac(entier(11, 99), 10),
  ])();
}

/** Un prix unitaire en centimes, jamais rond au point d'être trivial. */
export function prixUnitaire(minCentimes = 120, maxCentimes = 990): number {
  for (;;) {
    const c = entier(minCentimes, maxCentimes);
    if (c % 10 !== 0) return c;
  }
}
