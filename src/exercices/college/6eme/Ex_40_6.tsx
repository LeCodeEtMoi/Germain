import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : un problème de proportionnalité en plusieurs étapes.
 *
 *   Passage par l'unité, puis changement de quantité, puis remise en
 *   pourcentage. Chaque réponse sert à la suivante, et tout est calculé en
 *   centimes pour qu'aucun arrondi n'intervienne.
 */

/* ===== Logique ===== */

const SORTIES = [
  { projet: 'la sortie au planétarium', article: 'billets', beneficiaire: 'élèves' },
  { projet: 'le voyage à la mer', article: 'entrées', beneficiaire: 'participants' },
  { projet: 'le tournoi inter-collèges', article: 'maillots', beneficiaire: 'joueuses et joueurs' },
];

export type Exercice = {
  /** Lot connu : `lot` articles pour `prixLotCentimes`. */
  lot: number;
  prixUnitaireCentimes: number;
  /** La quantité réellement commandée. */
  commande: number;
  /** La remise accordée, en pourcentage. */
  remise: number;
  sortie: (typeof SORTIES)[number];
};

export function genererExercice(): Exercice {
  const lot = entier(4, 9);
  // Un prix unitaire en centimes, multiple de 20 : la remise tombe juste.
  const prixUnitaireCentimes = entier(15, 60) * 20;
  // La commande est un multiple de 5 : les pourcentages restent entiers.
  const commande = entier(5, 24) * 5;
  return {
    lot,
    prixUnitaireCentimes,
    commande,
    remise: choisir([5, 10, 15, 20, 25]),
    sortie: choisir(SORTIES),
  };
}

export const prixLot = (exo: Exercice): Decimal => dec(exo.prixUnitaireCentimes * exo.lot, 2);
export const prixUnitaire = (exo: Exercice): Decimal => dec(exo.prixUnitaireCentimes, 2);
export const prixCommandeCentimes = (exo: Exercice) => exo.prixUnitaireCentimes * exo.commande;
export const prixCommande = (exo: Exercice): Decimal => dec(prixCommandeCentimes(exo), 2);
export const remiseCentimes = (exo: Exercice) => (prixCommandeCentimes(exo) * exo.remise) / 100;
export const montantRemise = (exo: Exercice): Decimal => dec(remiseCentimes(exo), 2);
export const prixFinal = (exo: Exercice): Decimal =>
  dec(prixCommandeCentimes(exo) - remiseCentimes(exo), 2);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'unitaire',
    libelle: (
      <>
        Un lot de {exo.lot} {exo.sortie.article} coûte <strong>{ecrire(prixLot(exo))} €</strong>. Quel est le
        prix d'un seul ?
      </>
    ),
    verifier: verifierDecimal(prixUnitaire(exo)),
    placeholder: 'Ex : 4,60',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'commande',
    libelle: (
      <>
        Le collège en commande <strong>{exo.commande}</strong>. Combien coûte la commande avant remise ?
      </>
    ),
    verifier: verifierDecimal(prixCommande(exo)),
    placeholder: 'Ex : 414,00',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'remise',
    libelle: (
      <>
        Le fournisseur accorde une remise de <strong>{exo.remise} %</strong>. À combien s'élève cette remise ?
      </>
    ),
    verifier: verifierDecimal(montantRemise(exo)),
    placeholder: 'Ex : 41,40',
    aide: 'Le montant en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'final',
    libelle: <>Quel est le prix à payer après la remise ?</>,
    verifier: verifierDecimal(prixFinal(exo)),
    placeholder: 'Ex : 372,60',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
];

/* ===== Affichage ===== */

export default function ProblemeDeProportionnalite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const lot = prixLot(exo);
  const unitaire = prixUnitaire(exo);
  const commande = prixCommande(exo);
  const remise = montantRemise(exo);
  const final = prixFinal(exo);
  const tauxRestant = 100 - exo.remise;
  const parAutreChemin = dec((prixCommandeCentimes(exo) * tauxRestant) / 100, 2);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Le collège prépare <strong>{exo.sortie.projet}</strong> et doit commander des{' '}
          {exo.sortie.article} pour ses {exo.sortie.beneficiaire}.
        </p>
        <p>
          Les quatre questions s'enchaînent : le prix d'un article sert à calculer celui de la commande, qui sert
          à calculer la remise, qui sert à calculer le prix final.
        </p>
      </Enonce>
      <Donnees
        elements={[
          [`Lot de ${exo.lot} ${exo.sortie.article}`, `${ecrire(lot)} €`],
          ['Quantité commandée', String(exo.commande)],
          ['Remise accordée', `${exo.remise} %`],
        ]}
      />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            {ecrire(unitaire)} € l'unité, {ecrire(commande)} € la commande, {ecrire(remise)} € de remise, et{' '}
            {ecrire(final)} € à payer.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Étape 1 — le passage par l'unité.</strong> {ecrire(lot)} ÷ {exo.lot} ={' '}
              <strong>{ecrire(unitaire)} €</strong>. En centimes :{' '}
              {exo.prixUnitaireCentimes * exo.lot} ÷ {exo.lot} = {exo.prixUnitaireCentimes}.
            </li>
            <li>
              <strong>Étape 2 — la commande.</strong> On multiplie le prix unitaire par la quantité :{' '}
              {exo.commande} × {ecrire(unitaire)} = <strong>{ecrire(commande)} €</strong>.
            </li>
            <li>
              <strong>Étape 3 — la remise.</strong> {exo.remise} % de {ecrire(commande)} € :{' '}
              {prixCommandeCentimes(exo)} × {exo.remise} ={' '}
              {prixCommandeCentimes(exo) * exo.remise}, puis ÷ 100 = {remiseCentimes(exo)} centimes, soit{' '}
              <strong>{ecrire(remise)} €</strong>.
            </li>
            <li>
              <strong>Étape 4 — le prix à payer.</strong> {ecrire(commande)} − {ecrire(remise)} ={' '}
              <strong>{ecrire(final)} €</strong>.
            </li>
            <li>
              <strong>Un raccourci pour la dernière étape.</strong> Payer après une remise de {exo.remise} %,
              c'est payer {tauxRestant} % du prix. On peut donc aller directement au résultat :{' '}
              {tauxRestant} % de {ecrire(commande)} = {ecrire(parAutreChemin)} €. On retrouve bien la même
              somme, en une opération au lieu de deux.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Une remise se <strong>soustrait</strong> : le prix final est forcément plus petit que le prix de
              départ. {ecrire(final)} € est bien inférieur à {ecrire(commande)} €.
            </li>
            <li>
              Avance une question à la fois et note chaque résultat. Enchaîner les quatre calculs d'un seul jet
              rend l'erreur impossible à localiser.
            </li>
            <li>
              Le raccourci « payer {tauxRestant} % » est plus rapide, mais il faut avoir compris pourquoi : il
              remplace deux opérations par une seule, il ne les ajoute pas.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
