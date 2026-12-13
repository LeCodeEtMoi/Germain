import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : le coefficient de proportionnalité.
 *
 *   On le trouve en divisant une valeur de la seconde ligne par celle de la
 *   première. Ici le coefficient est un prix unitaire en euros, donc un
 *   décimal : tous les calculs se font en centimes, en entiers.
 */

/* ===== Logique ===== */

const ARTICLES = [
  { singulier: 'un cahier', pluriel: 'cahiers' },
  { singulier: 'un stylo', pluriel: 'stylos' },
  { singulier: 'une gomme', pluriel: 'gommes' },
  { singulier: 'un badge', pluriel: 'badges' },
  { singulier: 'une carte postale', pluriel: 'cartes postales' },
];

export type Exercice = {
  /** Le prix unitaire, en centimes. */
  prixCentimes: number;
  /** La quantité connue, qui sert à trouver le coefficient. */
  quantiteConnue: number;
  /** Une quantité à prévoir. */
  quantiteCherchee: number;
  /** Un prix dont il faut retrouver la quantité. */
  quantiteInverse: number;
  article: (typeof ARTICLES)[number];
};

export function genererExercice(): Exercice {
  // Un prix unitaire « rond en centimes » mais pas en euros, du genre 2,40 €.
  const prixCentimes = entier(12, 95) * 10;
  const quantiteConnue = entier(4, 9);
  let quantiteCherchee = entier(11, 25);
  while (quantiteCherchee === quantiteConnue) quantiteCherchee = entier(11, 25);
  let quantiteInverse = entier(3, 15);
  while (quantiteInverse === quantiteConnue || quantiteInverse === quantiteCherchee) {
    quantiteInverse = entier(3, 15);
  }
  return { prixCentimes, quantiteConnue, quantiteCherchee, quantiteInverse, article: choisir(ARTICLES) };
}

export const prixUnitaireDec = (exo: Exercice): Decimal => dec(exo.prixCentimes, 2);
export const prixConnu = (exo: Exercice): Decimal => dec(exo.prixCentimes * exo.quantiteConnue, 2);
export const prixCherche = (exo: Exercice): Decimal => dec(exo.prixCentimes * exo.quantiteCherchee, 2);
export const prixInverse = (exo: Exercice): Decimal => dec(exo.prixCentimes * exo.quantiteInverse, 2);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'coefficient',
    libelle: (
      <>
        {exo.quantiteConnue} {exo.article.pluriel} identiques coûtent{' '}
        <strong>{ecrire(prixConnu(exo))} €</strong>. Quel est le prix d'un seul, c'est-à-dire le coefficient de
        proportionnalité ?
      </>
    ),
    verifier: verifierDecimal(prixUnitaireDec(exo)),
    placeholder: 'Ex : 2,40',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'cherche',
    libelle: (
      <>
        Combien coûteraient {exo.quantiteCherchee} {exo.article.pluriel} ?
      </>
    ),
    verifier: verifierDecimal(prixCherche(exo)),
    placeholder: 'Ex : 36,00',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
  {
    type: 'nombre',
    id: 'inverse',
    libelle: (
      <>
        Avec <strong>{ecrire(prixInverse(exo))} €</strong>, combien peut-on en acheter exactement ?
      </>
    ),
    attendu: exo.quantiteInverse,
    placeholder: 'Ex : 9',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'sens',
    libelle: <>Pour retrouver une quantité à partir d'un prix, que fait-on avec le coefficient ?</>,
    attendu: 'on divise le prix par le coefficient',
    options: [
      { valeur: 'on divise le prix par le coefficient', contenu: <>on divise le prix par le coefficient</> },
      { valeur: 'on multiplie le prix par le coefficient', contenu: <>on multiplie le prix par le coefficient</> },
      { valeur: 'on ajoute le coefficient au prix', contenu: <>on ajoute le coefficient au prix</> },
    ],
  },
];

/* ===== Affichage ===== */

export default function CoefficientDeProportionnalite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const unitaire = prixUnitaireDec(exo);
  const connu = prixConnu(exo);
  const cherche = prixCherche(exo);
  const inverse = prixInverse(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans une situation de proportionnalité, un seul nombre relie les deux grandeurs : le{' '}
          <strong>coefficient de proportionnalité</strong>. Pour un achat d'articles identiques, c'est tout
          simplement le <strong>prix d'un article</strong>.
        </p>
        <div className="exercice-formule">
          prix total = nombre d'articles × prix unitaire
          <br />
          nombre d'articles = prix total ÷ prix unitaire
        </div>
        <p>
          On le trouve en divisant une valeur de la seconde ligne du tableau par celle qui lui correspond dans la
          première.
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
            Le coefficient vaut {ecrire(unitaire)} € par {exo.article.singulier.replace(/^une? /, '')}, donc{' '}
            {exo.quantiteCherchee} {exo.article.pluriel} coûtent {ecrire(cherche)} €, et{' '}
            {ecrire(inverse)} € permettent d'en acheter {exo.quantiteInverse}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le coefficient.</strong> On divise le prix total par la quantité :{' '}
              {ecrire(connu)} ÷ {exo.quantiteConnue} = <strong>{ecrire(unitaire)} €</strong>. En centimes,
              c'est {exo.prixCentimes * exo.quantiteConnue} ÷ {exo.quantiteConnue} = {exo.prixCentimes}{' '}
              centimes, donc {ecrire(unitaire)} €.
            </li>
            <li>
              <strong>Prévoir un prix.</strong> On multiplie la quantité par le coefficient :{' '}
              {exo.quantiteCherchee} × {ecrire(unitaire)} = <strong>{ecrire(cherche)} €</strong>.
            </li>
            <li>
              <strong>Faire le chemin inverse.</strong> Cette fois on connaît le prix et on cherche la quantité :
              on <em>divise</em> par le coefficient. {ecrire(inverse)} ÷ {ecrire(unitaire)} ={' '}
              <strong>{exo.quantiteInverse}</strong>. En centimes : {exo.prixCentimes * exo.quantiteInverse} ÷{' '}
              {exo.prixCentimes} = {exo.quantiteInverse}.
            </li>
            <li>
              <strong>Retenir le sens.</strong> Le coefficient fait passer de la première ligne à la seconde par
              une multiplication. Pour remonter de la seconde à la première, on divise. C'est le même nombre, mais
              utilisé dans l'autre sens.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Contrôle l'ordre de grandeur : {exo.quantiteCherchee} {exo.article.pluriel} coûtent forcément plus
              cher que {exo.quantiteConnue}. Si ton résultat est plus petit, tu as divisé au lieu de multiplier.
            </li>
            <li>
              Passe par les centimes quand le prix unitaire a des décimales : les divisions tombent juste et
              aucune virgule ne se perd.
            </li>
            <li>
              Le coefficient porte une unité : ici des <strong>euros par {exo.article.singulier.replace(/^une? /, '')}</strong>.
              La nommer évite de le confondre avec son inverse.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
