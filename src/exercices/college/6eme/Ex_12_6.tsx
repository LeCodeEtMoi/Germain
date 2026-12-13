import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, multiplierParEntier, reduire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : multiplier un nombre décimal par un entier.
 *
 *   Méthode : on oublie la virgule, on multiplie comme avec des entiers, puis on
 *   replace la virgule en comptant les décimales du départ.
 *
 *   Q1 : un produit simple. Q2 : un produit plus grand.
 *   Q3 : un problème de prix au kilo.
 */

/* ===== Logique ===== */

const MARCHANDISES = [
  { produit: 'des pommes', unite: 'kg' },
  { produit: 'des cerises', unite: 'kg' },
  { produit: 'du riz', unite: 'kg' },
  { produit: 'de la peinture', unite: 'L' },
];

export type Exercice = {
  a: Decimal;
  k: number;
  b: Decimal;
  m: number;
  prix: Decimal;
  quantite: number;
  marchandise: (typeof MARCHANDISES)[number];
};

function tirer(decimales: number, maxEntier: number): Decimal {
  for (;;) {
    const chiffres = entier(10 ** decimales, maxEntier * 10 ** decimales);
    if (chiffres % 10 !== 0) return dec(chiffres, decimales);
  }
}

export function genererExercice(): Exercice {
  return {
    a: tirer(choisir([1, 2]), 9),
    k: entier(3, 9),
    b: tirer(choisir([2, 3]), 30),
    m: entier(11, 49),
    prix: dec(entier(120, 980), 2),
    quantite: entier(3, 12),
    marchandise: choisir(MARCHANDISES),
  };
}

export const produitA = (exo: Exercice) => reduire(multiplierParEntier(exo.a, exo.k));
export const produitB = (exo: Exercice) => reduire(multiplierParEntier(exo.b, exo.m));
export const total = (exo: Exercice) => reduire(multiplierParEntier(exo.prix, exo.quantite));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'simple',
    libelle: <>Calcule <strong>{ecrire(exo.a)} × {exo.k}</strong>.</>,
    verifier: verifierDecimal(produitA(exo)),
    placeholder: 'Ex : 12,6',
    aide: 'Le résultat, avec une virgule s’il en reste une.',
  },
  {
    type: 'expression',
    id: 'grand',
    libelle: <>Calcule <strong>{ecrire(exo.b)} × {exo.m}</strong>.</>,
    verifier: verifierDecimal(produitB(exo)),
    placeholder: 'Ex : 126,5',
    aide: 'Le résultat, avec une virgule s’il en reste une.',
  },
  {
    type: 'expression',
    id: 'prix',
    libelle: (
      <>
        On achète <strong>{exo.quantite} {exo.marchandise.unite}</strong> {exo.marchandise.produit} à{' '}
        <strong>{ecrire(exo.prix)} €</strong> le {exo.marchandise.unite}. Combien cela coûte-t-il ?
      </>
    ),
    verifier: verifierDecimal(total(exo)),
    placeholder: 'Ex : 17,40',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
];

/* ===== Affichage ===== */

export default function MultiplierDecimalEntier() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const pA = produitA(exo);
  const pB = produitB(exo);
  const t = total(exo);
  const sansVirguleA = exo.a.chiffres;
  const sansVirguleB = exo.b.chiffres;
  const prixCentimes = exo.prix.chiffres;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Pour multiplier un nombre décimal par un entier, on fait comme si la virgule n'existait pas. On pose la
          multiplication avec les chiffres seuls, puis on replace la virgule à la fin : le résultat a{' '}
          <strong>autant de décimales</strong> que le nombre de départ.
        </p>
        <div className="exercice-formule">
          2,4 × 3 : on calcule 24 × 3 = 72, puis on replace une décimale → 7,2
        </div>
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
            {ecrire(exo.a)} × {exo.k} = {ecrire(pA)}, {ecrire(exo.b)} × {exo.m} = {ecrire(pB)}, et l'achat revient
            à {ecrire(t)} €.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le premier produit.</strong> On enlève la virgule : {sansVirguleA} × {exo.k} ={' '}
              {sansVirguleA * exo.k}. Le nombre de départ avait {exo.a.decimales} décimale
              {exo.a.decimales > 1 ? 's' : ''}, donc le résultat aussi :{' '}
              <strong>{ecrire(multiplierParEntier(exo.a, exo.k))}</strong>
              {ecrire(pA) !== ecrire(multiplierParEntier(exo.a, exo.k)) ? `, soit ${ecrire(pA)}` : ''}.
            </li>
            <li>
              <strong>Le deuxième produit.</strong> Même méthode : {sansVirguleB} × {exo.m} ={' '}
              {sansVirguleB * exo.m}, puis on replace {exo.b.decimales} décimale
              {exo.b.decimales > 1 ? 's' : ''} → <strong>{ecrire(pB)}</strong>.
            </li>
            <li>
              <strong>Le prix total.</strong> {prixCentimes} × {exo.quantite} ={' '}
              {prixCentimes * exo.quantite}, et le prix avait 2 décimales, donc le total en a 2 :{' '}
              <strong>{ecrire(multiplierParEntier(exo.prix, exo.quantite))} €</strong>.
            </li>
            <li>
              <strong>Le contrôle par l'ordre de grandeur.</strong> {ecrire(exo.prix)} € est proche de{' '}
              {Math.round(exo.prix.chiffres / 100)} €, donc {exo.quantite} {exo.marchandise.unite} coûtent environ{' '}
              {Math.round(exo.prix.chiffres / 100) * exo.quantite} €. Le résultat {ecrire(t)} € est bien de cet
              ordre : la virgule est au bon endroit.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Compte les décimales <strong>avant</strong> de calculer, et note-les de côté : c'est ce nombre que tu
              replaceras à la fin.
            </li>
            <li>
              Un entier n'apporte aucune décimale. Multiplier par {exo.k} ne change donc pas le nombre de chiffres
              après la virgule.
            </li>
            <li>
              Vérifie toujours l'ordre de grandeur : si tu trouves un résultat dix fois trop grand ou trop petit,
              c'est la virgule qui est mal placée.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
