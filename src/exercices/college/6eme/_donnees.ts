/**
 * Outils pour le chapitre « Gestion de données » (Ex_41_6 à Ex_50_6).
 *
 * Deux familles : des séries d'effectifs (tableaux, diagrammes) et des
 * repères du plan (coordonnées, graphiques). Comme ailleurs dans le projet,
 * rien n'est laissé aux flottants : tous les effectifs sont entiers, et les
 * échelles sont choisies pour que chaque valeur tombe sur une graduation.
 */
import { choisir, entier, melanger } from '@/lib/maths.ts';

/* ================================================================
   Séries d'effectifs
================================================================ */

export interface Categorie {
  nom: string;
  effectif: number;
}

/** Une série dont tous les effectifs sont distincts : « le plus » a une réponse unique. */
export function serieDistincte(noms: readonly string[], min: number, max: number): Categorie[] {
  for (;;) {
    const effectifs = noms.map(() => entier(min, max));
    if (new Set(effectifs).size === effectifs.length) {
      return noms.map((nom, i) => ({ nom, effectif: effectifs[i] }));
    }
  }
}

/** Une série dont tous les effectifs sont des multiples de `pas`, distincts. */
export function serieSurEchelle(noms: readonly string[], pas: number, minPas: number, maxPas: number): Categorie[] {
  for (;;) {
    const parts = noms.map(() => entier(minPas, maxPas));
    if (new Set(parts).size === parts.length) {
      return noms.map((nom, i) => ({ nom, effectif: parts[i] * pas }));
    }
  }
}

export const effectifTotal = (s: Categorie[]): number => s.reduce((t, c) => t + c.effectif, 0);

export const plusGrande = (s: Categorie[]): Categorie =>
  s.reduce((m, c) => (c.effectif > m.effectif ? c : m));

export const plusPetite = (s: Categorie[]): Categorie =>
  s.reduce((m, c) => (c.effectif < m.effectif ? c : m));

/* ================================================================
   Tableaux à double entrée
================================================================ */

export interface DoubleEntree {
  lignes: string[];
  colonnes: string[];
  /** cases[i][j] : ligne i, colonne j. */
  cases: number[][];
}

export function doubleEntree(lignes: string[], colonnes: string[], min: number, max: number): DoubleEntree {
  return {
    lignes,
    colonnes,
    cases: lignes.map(() => colonnes.map(() => entier(min, max))),
  };
}

export const totalLigne = (t: DoubleEntree, i: number): number => t.cases[i].reduce((a, b) => a + b, 0);

export const totalColonne = (t: DoubleEntree, j: number): number =>
  t.cases.reduce((a, ligne) => a + ligne[j], 0);

export const totalGeneral = (t: DoubleEntree): number =>
  t.cases.reduce((a, ligne) => a + ligne.reduce((x, y) => x + y, 0), 0);

/* ================================================================
   Repérage dans le plan
================================================================ */

export interface Point {
  nom: string;
  x: number;
  y: number;
}

/** Des points à coordonnées entières, tous distincts, dans [0 ; largeur] × [0 ; hauteur]. */
export function pointsDistincts(noms: readonly string[], largeur: number, hauteur: number): Point[] {
  const vus = new Set<string>();
  const points: Point[] = [];
  for (const nom of noms) {
    let x = 0;
    let y = 0;
    do {
      x = entier(1, largeur - 1);
      y = entier(1, hauteur - 1);
    } while (vus.has(`${x},${y}`));
    vus.add(`${x},${y}`);
    points.push({ nom, x, y });
  }
  return points;
}

/**
 * Trois sommets d'un rectangle à côtés parallèles aux axes, et le quatrième
 * à trouver. Les points sont donnés dans le désordre.
 */
export function rectangleIncomplet(largeur: number, hauteur: number, noms: readonly string[]) {
  const x1 = entier(1, largeur - 3);
  const x2 = entier(x1 + 2, largeur - 1);
  const y1 = entier(1, hauteur - 3);
  const y2 = entier(y1 + 2, hauteur - 1);
  const sommets = [
    { x: x1, y: y1 },
    { x: x2, y: y1 },
    { x: x2, y: y2 },
    { x: x1, y: y2 },
  ];
  const manquant = sommets[entier(0, 3)];
  const connus = sommets.filter((s) => s !== manquant);
  return {
    connus: connus.map((s, i) => ({ nom: noms[i], ...s })),
    manquant: { nom: noms[3], ...manquant },
  };
}

/* ================================================================
   Séries chronologiques (graphiques cartésiens)
================================================================ */

export interface Mesure {
  heure: number;
  valeur: number;
}

/**
 * Une courbe de températures : une montée puis une descente, à valeurs
 * entières et toutes distinctes autour du maximum.
 */
export function courbeTemperature(heures: readonly number[]): Mesure[] {
  const sommet = entier(2, heures.length - 2);
  const depart = entier(4, 11);
  const amplitude = entier(6, 14);
  return heures.map((heure, i) => {
    const distance = Math.abs(i - sommet);
    const baisse = distance === 0 ? 0 : distance * entier(2, 3);
    return { heure, valeur: Math.max(depart, depart + amplitude - baisse) };
  });
}

/* ================================================================
   Vocabulaire et libellés
================================================================ */

export const SPORTS = ['natation', 'escalade', 'basket', 'athlétisme', 'judo'] as const;
export const ANIMAUX = ['chats', 'chiens', 'lapins', 'oiseaux', 'poissons'] as const;
export const MATIERES = ['romans', 'bandes dessinées', 'documentaires', 'revues'] as const;
export const COULEURS = ['bleu', 'vert', 'rouge', 'jaune', 'violet'] as const;

/** Trois à cinq libellés pris dans une même famille, mélangés. */
export function libelles(combien: number): string[] {
  const famille = choisir([SPORTS, ANIMAUX, MATIERES, COULEURS]);
  return melanger(famille).slice(0, Math.min(combien, famille.length));
}
