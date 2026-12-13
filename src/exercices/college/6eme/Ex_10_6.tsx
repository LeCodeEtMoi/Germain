import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, reduire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : multiplier et diviser par 10, 100, 1 000.
 *
 *   Multiplier par 10^k décale la virgule de k rangs vers la droite,
 *   diviser la décale de k rangs vers la gauche. Les chiffres ne changent
 *   jamais : seule leur place change.
 *
 *   Q1 : une multiplication.
 *   Q2 : une division.
 *   Q3 : une conversion d'unité, qui est une multiplication déguisée.
 */

/* ===== Logique ===== */

const CONVERSIONS = [
  { de: 'm', vers: 'cm', zeros: 2, sens: 'x' as const, objet: 'la longueur d’un banc' },
  { de: 'kg', vers: 'g', zeros: 3, sens: 'x' as const, objet: 'la masse d’un sac' },
  { de: 'L', vers: 'cL', zeros: 2, sens: 'x' as const, objet: 'la contenance d’une bouteille' },
  { de: 'cm', vers: 'm', zeros: 2, sens: '/' as const, objet: 'la hauteur d’une étagère' },
  { de: 'g', vers: 'kg', zeros: 3, sens: '/' as const, objet: 'la masse d’une pomme' },
];

export type Exercice = {
  nombre: Decimal;
  zerosMult: number;
  zerosDiv: number;
  conversion: (typeof CONVERSIONS)[number];
  valeurConversion: Decimal;
};

export function genererExercice(): Exercice {
  const conversion = choisir(CONVERSIONS);
  // Pas de zéro final : « 12,30 × 10 » afficherait un résultat à zéro inutile.
  let chiffres = entier(100, 9999);
  while (chiffres % 10 === 0) chiffres = entier(100, 9999);
  return {
    nombre: dec(chiffres, 2),
    zerosMult: choisir([1, 2, 3]),
    zerosDiv: choisir([1, 2, 3]),
    conversion,
    // Une mesure décimale quand on multiplie (2,50 m), un entier quand on divise (250 g).
    valeurConversion: conversion.sens === 'x' ? dec(entier(10, 999), 2) : dec(entier(10, 99999), 0),
  };
}

/** Multiplier par 10^k : on retire k décimales (et on en ajoute si besoin). */
export const multiplier = (d: Decimal, k: number): Decimal =>
  d.decimales >= k ? { chiffres: d.chiffres, decimales: d.decimales - k } : { chiffres: d.chiffres * 10 ** (k - d.decimales), decimales: 0 };

/** Diviser par 10^k : on ajoute k décimales. */
export const diviser = (d: Decimal, k: number): Decimal => ({ chiffres: d.chiffres, decimales: d.decimales + k });

export const resultatConversion = (exo: Exercice): Decimal =>
  exo.conversion.sens === 'x'
    ? multiplier(exo.valeurConversion, exo.conversion.zeros)
    : diviser(exo.valeurConversion, exo.conversion.zeros);

export const questions = (exo: Exercice): Question[] => {
  const c = exo.conversion;
  return [
    {
      type: 'expression',
      id: 'multiplier',
      libelle: (
        <>
          Calcule <strong>{ecrire(exo.nombre)} × {(10 ** exo.zerosMult).toLocaleString('fr-FR').replace(/\s/g, ' ')}</strong>.
        </>
      ),
      verifier: verifierDecimal(multiplier(exo.nombre, exo.zerosMult)),
      placeholder: 'Ex : 123,4',
      aide: 'Le résultat, avec une virgule s’il en reste une.',
    },
    {
      type: 'expression',
      id: 'diviser',
      libelle: (
        <>
          Calcule <strong>{ecrire(exo.nombre)} ÷ {(10 ** exo.zerosDiv).toLocaleString('fr-FR').replace(/\s/g, ' ')}</strong>.
        </>
      ),
      verifier: verifierDecimal(diviser(exo.nombre, exo.zerosDiv)),
      placeholder: 'Ex : 0,1234',
      aide: 'Le résultat, avec une virgule.',
    },
    {
      type: 'expression',
      id: 'conversion',
      libelle: (
        <>
          On mesure {c.objet} : <strong>{ecrire(exo.valeurConversion)} {c.de}</strong>. Combien cela fait-il en{' '}
          <strong>{c.vers}</strong> ?
        </>
      ),
      verifier: verifierDecimal(resultatConversion(exo)),
      placeholder: 'Ex : 250',
      aide: `Le résultat en ${c.vers}, sans écrire l’unité.`,
    },
  ];
};

/* ===== Affichage ===== */

export default function MultiplierParDix() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const c = exo.conversion;
  const produit = reduire(multiplier(exo.nombre, exo.zerosMult));
  const quotient = reduire(diviser(exo.nombre, exo.zerosDiv));
  const conv = reduire(resultatConversion(exo));
  const espacer = (x: number) => x.toLocaleString('fr-FR').replace(/\s/g, ' ');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Multiplier ou diviser par 10, 100 ou 1 000 ne change aucun chiffre : cela déplace seulement la virgule.
        </p>
        <div className="exercice-formule">
          3,45 × 100 = 345
          <br />
          3,45 ÷ 100 = 0,0345
        </div>
        <p>
          Vers la <strong>droite</strong> quand on multiplie, vers la <strong>gauche</strong> quand on divise,
          d'autant de rangs qu'il y a de zéros.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            {ecrire(exo.nombre)} × {espacer(10 ** exo.zerosMult)} = {ecrire(produit)}, {ecrire(exo.nombre)} ÷{' '}
            {espacer(10 ** exo.zerosDiv)} = {ecrire(quotient)}, et {ecrire(exo.valeurConversion)} {c.de} ={' '}
            {ecrire(conv)} {c.vers}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La multiplication.</strong> {espacer(10 ** exo.zerosMult)} a {exo.zerosMult} zéro
              {exo.zerosMult > 1 ? 's' : ''}, donc la virgule se déplace de {exo.zerosMult} rang
              {exo.zerosMult > 1 ? 's' : ''} vers la droite. {ecrire(exo.nombre)} devient{' '}
              <strong>{ecrire(produit)}</strong>. Le résultat est plus grand que le nombre de départ : c'est
              normal, on multiplie.
            </li>
            <li>
              <strong>La division.</strong> Cette fois la virgule part vers la gauche de {exo.zerosDiv} rang
              {exo.zerosDiv > 1 ? 's' : ''}. On ajoute des zéros devant si la place manque :{' '}
              {ecrire(exo.nombre)} devient <strong>{ecrire(quotient)}</strong>, un nombre plus petit.
            </li>
            <li>
              <strong>La conversion.</strong> La relation entre les deux unités est{' '}
              {c.sens === 'x' ? (
                <>
                  1 {c.de} = {espacer(10 ** c.zeros)} {c.vers}
                </>
              ) : (
                <>
                  1 {c.vers} = {espacer(10 ** c.zeros)} {c.de}
                </>
              )}
              . Passer de {c.de} à {c.vers}, c'est donc {c.sens === 'x' ? 'multiplier' : 'diviser'} par{' '}
              {espacer(10 ** c.zeros)} : {ecrire(exo.valeurConversion)} {c.de} ={' '}
              <strong>{ecrire(conv)} {c.vers}</strong>.
            </li>
            <li>
              <strong>Le réflexe qui évite l'erreur.</strong> Avant de calculer, demande-toi si le résultat doit
              être plus grand ou plus petit. Des {c.vers} sont{' '}
              {c.sens === 'x' ? 'plus petits' : 'plus grands'} que des {c.de}, il en faut donc{' '}
              {c.sens === 'x' ? 'plus' : 'moins'} : le nombre doit {c.sens === 'x' ? 'augmenter' : 'diminuer'}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Compte les zéros, pas les chiffres : × 1 000 déplace la virgule de 3 rangs, quel que soit le nombre.
            </li>
            <li>
              Quand la virgule sort du nombre, on ajoute des zéros : 3,45 × 1 000 = 3 450, et 3,45 ÷ 1 000 =
              0,00345.
            </li>
            <li>
              Pour les conversions, écris d'abord la relation entre les deux unités —{' '}
              {c.sens === 'x' ? `1 ${c.de} = ${espacer(10 ** c.zeros)} ${c.vers}` : `1 ${c.vers} = ${espacer(10 ** c.zeros)} ${c.de}`}{' '}
              — : le sens du calcul en découle.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
