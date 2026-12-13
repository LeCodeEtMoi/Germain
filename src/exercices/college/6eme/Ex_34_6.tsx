import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : le passage par l'unité.
 *
 *   Quand le coefficient n'est pas donné, on le reconstruit en ramenant à
 *   une unité : « combien pour 1 ? », puis « donc combien pour n ? ».
 *   C'est la méthode de référence en Sixième, avant la règle de trois.
 */

/* ===== Logique ===== */

const RECETTES = [
  { plat: 'crêpes', ingredient: 'de farine', unite: 'g', pour: 'personnes' },
  { plat: 'gâteau au chocolat', ingredient: 'de chocolat', unite: 'g', pour: 'parts' },
  { plat: 'soupe', ingredient: "d'eau", unite: 'cL', pour: 'bols' },
];

export type Exercice = {
  /** Recette : `quantite` unités d'ingrédient pour `personnes` personnes. */
  personnes: number;
  parPersonne: number;
  personnesCherchees: number;
  recette: (typeof RECETTES)[number];
  /** Achat : prix en centimes pour `nbAchat` articles. */
  nbAchat: number;
  prixUnitaireCentimes: number;
  nbCherche: number;
};

export function genererExercice(): Exercice {
  // Les deux plages ne se chevauchent pas : la quantité cherchée diffère
  // toujours de celle de l'énoncé, sans avoir à retirer.
  const personnes = entier(4, 8);
  const parPersonne = entier(3, 18) * 5;
  const personnesCherchees = entier(9, 24);

  const nbAchat = entier(3, 7);
  const prixUnitaireCentimes = entier(15, 90) * 10;
  const nbCherche = entier(8, 20);

  return {
    personnes,
    parPersonne,
    personnesCherchees,
    recette: choisir(RECETTES),
    nbAchat,
    prixUnitaireCentimes,
    nbCherche,
  };
}

export const quantiteRecette = (exo: Exercice) => exo.parPersonne * exo.personnes;
export const quantiteCherchee = (exo: Exercice) => exo.parPersonne * exo.personnesCherchees;
export const prixAchat = (exo: Exercice): Decimal => dec(exo.prixUnitaireCentimes * exo.nbAchat, 2);
export const prixUnitaire = (exo: Exercice): Decimal => dec(exo.prixUnitaireCentimes, 2);
export const prixCherche = (exo: Exercice): Decimal => dec(exo.prixUnitaireCentimes * exo.nbCherche, 2);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'parPersonne',
    libelle: (
      <>
        La recette utilise <strong>{quantiteRecette(exo)} {exo.recette.unite}</strong>{' '}
        {exo.recette.ingredient} pour {exo.personnes} {exo.recette.pour}. Combien en faut-il pour une seule ?
      </>
    ),
    attendu: exo.parPersonne,
    placeholder: 'Ex : 40',
    aide: `Un nombre entier, en ${exo.recette.unite}.`,
  },
  {
    type: 'nombre',
    id: 'cherchee',
    libelle: (
      <>
        Et pour {exo.personnesCherchees} {exo.recette.pour} ?
      </>
    ),
    attendu: quantiteCherchee(exo),
    placeholder: 'Ex : 600',
    aide: `Un nombre entier, en ${exo.recette.unite}.`,
  },
  {
    type: 'expression',
    id: 'prixUnitaire',
    libelle: (
      <>
        Autre situation : {exo.nbAchat} articles identiques coûtent{' '}
        <strong>{ecrire(prixAchat(exo))} €</strong>. Combien coûte un article ?
      </>
    ),
    verifier: verifierDecimal(prixUnitaire(exo)),
    placeholder: 'Ex : 3,50',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'prixCherche',
    libelle: (
      <>
        Combien coûteraient {exo.nbCherche} de ces articles ?
      </>
    ),
    verifier: verifierDecimal(prixCherche(exo)),
    placeholder: 'Ex : 42,00',
    aide: 'Le prix en euros, sans écrire l’unité.',
  },
];

/* ===== Affichage ===== */

export default function PassageParLUnite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const totale = quantiteRecette(exo);
  const cherchee = quantiteCherchee(exo);
  const pAchat = prixAchat(exo);
  const pUnit = prixUnitaire(exo);
  const pCherche = prixCherche(exo);
  const singulier = exo.recette.pour.replace(/s$/, '');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Quand on ne connaît pas le coefficient, on le fabrique en deux temps. D'abord on{' '}
          <strong>ramène à une unité</strong> en divisant, puis on <strong>multiplie</strong> par la quantité
          voulue. C'est ce qu'on appelle le passage par l'unité.
        </p>
        <div className="exercice-formule">
          6 cahiers coûtent 9 € → 1 cahier coûte 9 ÷ 6 = 1,50 € → 10 cahiers coûtent 10 × 1,50 = 15 €
        </div>
      </Enonce>
      <Donnees
        elements={[
          [`${exo.recette.plat.charAt(0).toUpperCase() + exo.recette.plat.slice(1)}`, `${totale} ${exo.recette.unite} ${exo.recette.ingredient} pour ${exo.personnes} ${exo.recette.pour}`],
          ['Achat', `${exo.nbAchat} articles pour ${ecrire(pAchat)} €`],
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
            Il faut {exo.parPersonne} {exo.recette.unite} par {singulier}, donc {cherchee}{' '}
            {exo.recette.unite} pour {exo.personnesCherchees} ; et l'article coûte {ecrire(pUnit)} €, donc{' '}
            {ecrire(pCherche)} € pour {exo.nbCherche}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Étape 1 — revenir à une unité.</strong> {totale} {exo.recette.unite} pour{' '}
              {exo.personnes} {exo.recette.pour}, donc pour un seul {singulier} : {totale} ÷{' '}
              {exo.personnes} = <strong>{exo.parPersonne} {exo.recette.unite}</strong>.
            </li>
            <li>
              <strong>Étape 2 — multiplier.</strong> Pour {exo.personnesCherchees} {exo.recette.pour} :{' '}
              {exo.parPersonne} × {exo.personnesCherchees} ={' '}
              <strong>{cherchee} {exo.recette.unite}</strong>.
            </li>
            <li>
              <strong>Le même raisonnement sur un prix.</strong> {ecrire(pAchat)} ÷ {exo.nbAchat} ={' '}
              <strong>{ecrire(pUnit)} €</strong> pour un article, puis {exo.nbCherche} × {ecrire(pUnit)} ={' '}
              <strong>{ecrire(pCherche)} €</strong>. En centimes, les deux opérations restent entières :{' '}
              {exo.prixUnitaireCentimes * exo.nbAchat} ÷ {exo.nbAchat} = {exo.prixUnitaireCentimes}, puis{' '}
              {exo.prixUnitaireCentimes} × {exo.nbCherche} = {exo.prixUnitaireCentimes * exo.nbCherche}.
            </li>
            <li>
              <strong>Pourquoi cette méthode marche.</strong> Le prix pour une unité <em>est</em> le coefficient
              de proportionnalité. Passer par l'unité, c'est donc calculer le coefficient sans le nommer —
              d'où son efficacité quand l'énoncé ne le donne pas.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              L'ordre compte : on <strong>divise d'abord</strong>, on multiplie ensuite. Multiplier avant de
              diviser donne le même résultat mais avec des nombres beaucoup plus grands.
            </li>
            <li>
              Écris l'unité à chaque étape ({exo.recette.unite} par {singulier}, puis{' '}
              {exo.recette.unite}). C'est le meilleur garde-fou contre une division à l'envers.
            </li>
            <li>
              Contrôle le sens : {exo.personnesCherchees} est{' '}
              {exo.personnesCherchees > exo.personnes ? 'plus grand' : 'plus petit'} que {exo.personnes}, donc le
              résultat doit être {exo.personnesCherchees > exo.personnes ? 'plus grand' : 'plus petit'} que{' '}
              {totale}.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
