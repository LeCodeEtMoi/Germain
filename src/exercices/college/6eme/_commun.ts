/**
 * Point d'entrée UNIQUE des exercices de Sixième.
 *
 * Tous les fichiers Ex_*_6.tsx importent leurs outils depuis ce fichier.
 * Si l'un de ces chemins ne correspond pas à l'organisation du projet,
 * c'est ICI (et seulement ici) qu'il faut le corriger.
 */
export { useTirage, Chargement, Cadre, Titre, Enonce, Donnees } from '@/components/exercice/ExerciceUI.tsx';
export { default as Questions, type Question } from '@/components/exercice/Questions.tsx';
export { default as MathTex } from '@/components/math/MathTex.tsx';
export { entier, choisir, melanger } from '@/lib/maths.ts';
export { arrondi, texDec, txtDec } from '@/lib/but.ts';
export type { ResultatExpression } from '@/lib/reponses.ts';
export * from './_nombres.ts';
export * from './_calculs.ts';
export * from './_fractions.ts';
export * from './_proportionnalite.ts';
export * from './_donnees.ts';
