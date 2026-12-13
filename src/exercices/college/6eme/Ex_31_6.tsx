import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { casserUneColonne, estProportionnel, hautsCompatibles, tableauProportionnel, type Colonne } from './_commun.ts';
import { frac } from './_commun.ts';

/**
 * Exercice : reconnaître une situation de proportionnalité.
 *
 *   Deux tableaux : l'un proportionnel, l'autre non — et le second ne l'est
 *   « presque », pour qu'on ne puisse pas trancher à l'œil. Puis trois
 *   situations décrites en français, dont une seule est proportionnelle.
 */

/* ===== Logique ===== */

const GRANDEURS = [
  { haut: 'Nombre de cahiers', bas: 'Prix (€)' },
  { haut: 'Nombre de places', bas: 'Recette (€)' },
  { haut: 'Nombre de sachets', bas: 'Masse (g)' },
  { haut: 'Nombre de bidons', bas: 'Volume (L)' },
];

const SITUATIONS = [
  { texte: "le prix payé et le nombre d'articles identiques achetés", proportionnel: true },
  { texte: 'la distance parcourue et la durée, à vitesse constante', proportionnel: true },
  { texte: "la masse d'un sachet de bonbons et le nombre de bonbons qu'il contient", proportionnel: true },
  { texte: "l'âge d'une personne et sa taille", proportionnel: false },
  { texte: "le périmètre d'un carré et l'aire de ce carré", proportionnel: false },
  { texte: "la température d'une journée et l'heure qu'il est", proportionnel: false },
  { texte: "le prix d'une place de cinéma et l'âge du spectateur", proportionnel: false },
];

export type Exercice = {
  bonnes: Colonne[];
  mauvaises: Colonne[];
  /** Dans quel ordre les deux tableaux sont présentés. */
  bonEnPremier: boolean;
  grandeursA: (typeof GRANDEURS)[number];
  grandeursB: (typeof GRANDEURS)[number];
  coefficient: number;
  /** Le coefficient du tableau non proportionnel, hors colonne fautive. */
  autreCoefficient: number;
  /** L'indice de la colonne volontairement fausse. */
  indexCasse: number;
  situations: (typeof SITUATIONS)[number][];
  bonneSituation: (typeof SITUATIONS)[number];
};

export function genererExercice(): Exercice {
  const coefficient = entier(3, 14);
  const bonnes = tableauProportionnel(frac(coefficient, 1), hautsCompatibles(1, 4, 15)).colonnes;

  const autreCoefficient = entier(3, 14);
  const presque = tableauProportionnel(frac(autreCoefficient, 1), hautsCompatibles(1, 4, 15));
  const { colonnes: mauvaises, index: indexCasse } = casserUneColonne(presque);

  const [g1, g2] = melanger(GRANDEURS).slice(0, 2);
  const vraies = SITUATIONS.filter((s) => s.proportionnel);
  const fausses = SITUATIONS.filter((s) => !s.proportionnel);
  const bonneSituation = choisir(vraies);

  return {
    bonnes,
    mauvaises,
    bonEnPremier: choisir([true, false]),
    grandeursA: g1,
    grandeursB: g2,
    coefficient,
    autreCoefficient,
    indexCasse,
    situations: melanger([bonneSituation, ...melanger(fausses).slice(0, 3)]),
    bonneSituation,
  };
}

export const tableauA = (exo: Exercice) => (exo.bonEnPremier ? exo.bonnes : exo.mauvaises);
export const tableauB = (exo: Exercice) => (exo.bonEnPremier ? exo.mauvaises : exo.bonnes);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'choix',
    id: 'tableauA',
    libelle: <>Le tableau 1 est-il un tableau de proportionnalité ?</>,
    attendu: estProportionnel(tableauA(exo)) ? 'oui' : 'non',
    enLigne: true,
    options: [
      { valeur: 'oui', contenu: <>Oui</> },
      { valeur: 'non', contenu: <>Non</> },
    ],
  },
  {
    type: 'choix',
    id: 'tableauB',
    libelle: <>Et le tableau 2 ?</>,
    attendu: estProportionnel(tableauB(exo)) ? 'oui' : 'non',
    enLigne: true,
    options: [
      { valeur: 'oui', contenu: <>Oui</> },
      { valeur: 'non', contenu: <>Non</> },
    ],
  },
  {
    type: 'nombre',
    id: 'coefficient',
    libelle: <>Pour celui des deux qui est proportionnel, par quel nombre multiplie-t-on la première ligne pour obtenir la seconde ?</>,
    attendu: exo.coefficient,
    placeholder: 'Ex : 7',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'situation',
    libelle: <>Parmi ces quatre situations, laquelle relève de la proportionnalité ?</>,
    attendu: exo.bonneSituation.texte,
    options: exo.situations.map((s) => ({ valeur: s.texte, contenu: <>{s.texte}</> })),
  },
];

/* ===== Affichage ===== */

function TableauProp({
  numero,
  colonnes,
  grandeurs,
}: {
  numero: number;
  colonnes: Colonne[];
  grandeurs: { haut: string; bas: string };
}) {
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">Tableau {numero}</th>
            {colonnes.map((c, i) => (
              <th scope="col" key={i}>
                {i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{grandeurs.haut}</th>
            {colonnes.map((c, i) => (
              <td key={i}>{c.haut}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">{grandeurs.bas}</th>
            {colonnes.map((c, i) => (
              <td key={i}>{c.bas}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function ReconnaitreLaProportionnalite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const A = tableauA(exo);
  const B = tableauB(exo);
  const numeroBon = exo.bonEnPremier ? 1 : 2;
  const numeroMauvais = exo.bonEnPremier ? 2 : 1;
  const mauvaises = exo.mauvaises;
  const indexCoupable = exo.indexCasse;
  const rapportTemoin = exo.autreCoefficient;
  const attendue = mauvaises[indexCoupable].haut * rapportTemoin;
  // Une colonne saine, citée en exemple dans la correction.
  const temoin = mauvaises[indexCoupable === 0 ? 1 : 0];

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Deux grandeurs sont <strong>proportionnelles</strong> quand on passe de l'une à l'autre en multipliant
          toujours par le <strong>même nombre</strong>. Ce nombre s'appelle le{' '}
          <strong>coefficient de proportionnalité</strong>.
        </p>
        <p>
          Pour vérifier qu'un tableau est proportionnel, on calcule le rapport de la seconde ligne sur la
          première, colonne par colonne. Si un seul rapport diffère, le tableau ne l'est pas.
        </p>
      </Enonce>
      <TableauProp numero={1} colonnes={A} grandeurs={exo.grandeursA} />
      <TableauProp numero={2} colonnes={B} grandeurs={exo.grandeursB} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            Seul le tableau {numeroBon} est proportionnel, de coefficient {exo.coefficient}, et la
            proportionnalité se rencontre bien dans la situation « {exo.bonneSituation.texte} ».
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le tableau {numeroBon}.</strong> On divise chaque valeur du bas par celle du haut :{' '}
              {exo.bonnes.map((c, i) => (
                <span key={i}>
                  {i > 0 ? ' ; ' : ''}
                  {c.bas} ÷ {c.haut} = {exo.coefficient}
                </span>
              ))}
              . Tous les rapports sont égaux à <strong>{exo.coefficient}</strong> : le tableau est bien
              proportionnel.
            </li>
            <li>
              <strong>Le tableau {numeroMauvais}.</strong> La plupart des colonnes donnent le rapport{' '}
              {rapportTemoin} — par exemple {temoin.bas} ÷ {temoin.haut} = {rapportTemoin}. Mais la colonne n°{' '}
              {indexCoupable + 1} fait exception :{' '}
              {mauvaises[indexCoupable].bas} ÷ {mauvaises[indexCoupable].haut} ne vaut pas{' '}
              {rapportTemoin}. Pour que le tableau soit proportionnel, il aurait fallu lire{' '}
              <strong>{attendue}</strong> au lieu de {mauvaises[indexCoupable].bas}. Une seule colonne fautive
              suffit : ce tableau n'est pas proportionnel.
            </li>
            <li>
              <strong>Le coefficient.</strong> C'est le nombre par lequel on multiplie la première ligne pour
              obtenir la seconde, ici <strong>{exo.coefficient}</strong>. On le trouve en divisant une valeur du
              bas par la valeur du haut qui lui correspond.
            </li>
            <li>
              <strong>Les situations.</strong> « {exo.bonneSituation.texte} » est proportionnelle : doubler l'une
              double l'autre. Les trois autres ne le sont pas — ce n'est pas parce que deux grandeurs augmentent
              ensemble qu'elles sont proportionnelles. Une personne deux fois plus âgée n'est pas deux fois plus
              grande.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Vérifie <strong>toutes</strong> les colonnes. Deux rapports égaux ne prouvent rien si le troisième
              est différent.
            </li>
            <li>
              « Augmenter en même temps » n'est pas « être proportionnel ». Il faut que multiplier l'une par 2, 3
              ou 10 multiplie l'autre par exactement le même nombre.
            </li>
            <li>
              Dans un tableau de proportionnalité, une colonne où le haut vaut 0 a forcément 0 en bas : c'est un
              contrôle rapide quand la colonne existe.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
