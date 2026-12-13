import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { effectifTotal, libelles, plusGrande, serieSurEchelle, type Categorie } from './_commun.ts';

/**
 * Exercice : construire un diagramme en bâtons.
 *
 *   Le mouvement inverse de l'exercice précédent : on part du tableau et on
 *   calcule les hauteurs. La question de l'échelle devient un vrai choix —
 *   trop petite, le diagramme déborde ; trop grande, il est illisible.
 */

/* ===== Logique ===== */

const CONTEXTES = [
  { titre: 'activités de la journée sportive', sujet: 'élèves' },
  { titre: 'animaux des élèves de la classe', sujet: 'élèves' },
  { titre: 'emprunts du mois au CDI', sujet: 'emprunts' },
  { titre: 'couleurs préférées des élèves', sujet: 'réponses' },
];

export type Exercice = {
  serie: Categorie[];
  /** L'échelle imposée pour les deux premières questions. */
  pas: number;
  /** La catégorie dont on demande la hauteur. */
  demandee: string;
  /** Une hauteur en carreaux, dont on demande l'effectif correspondant. */
  carreaux: number;
  /** Le nombre de carreaux disponibles sur la feuille, pour le choix d'échelle. */
  carreauxDisponibles: number;
  contexte: (typeof CONTEXTES)[number];
};

export function genererExercice(): Exercice {
  const noms = libelles(4);
  const pas = choisir([2, 5, 10]);
  const serie = serieSurEchelle(noms, pas, 2, 9);
  return {
    serie,
    pas,
    demandee: choisir(serie).nom,
    carreaux: entier(2, 9),
    carreauxDisponibles: choisir([10, 12, 15]),
    contexte: choisir(CONTEXTES),
  };
}

export const effectifDemande = (exo: Exercice) => exo.serie.find((c) => c.nom === exo.demandee)!.effectif;
export const hauteurDemandee = (exo: Exercice) => effectifDemande(exo) / exo.pas;
export const effectifDesCarreaux = (exo: Exercice) => exo.carreaux * exo.pas;
export const total = (exo: Exercice) => effectifTotal(exo.serie);

/**
 * Les échelles envisageables : celles qui divisent TOUS les effectifs, pour
 * que chaque bâton tombe sur une graduation entière.
 */
export const echellesPossibles = (exo: Exercice) =>
  [1, 2, 5, 10, 20].filter((e) => exo.serie.every((c) => c.effectif % e === 0));

/** La plus petite de ces échelles qui fasse tenir le plus grand bâton. */
export const echelleAdaptee = (exo: Exercice) => {
  const max = plusGrande(exo.serie).effectif;
  const possibles = echellesPossibles(exo);
  return possibles.find((e) => max / e <= exo.carreauxDisponibles) ?? possibles[possibles.length - 1];
};

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'hauteur',
    libelle: (
      <>
        On choisit une échelle où <strong>un carreau vaut {exo.pas}</strong>. Combien de carreaux doit mesurer le
        bâton de « <strong>{exo.demandee}</strong> » ?
      </>
    ),
    attendu: hauteurDemandee(exo),
    placeholder: 'Ex : 6',
    aide: 'Un nombre entier de carreaux.',
  },
  {
    type: 'nombre',
    id: 'effectif',
    libelle: (
      <>
        Avec cette même échelle, quel effectif représente un bâton de <strong>{exo.carreaux} carreaux</strong> ?
      </>
    ),
    attendu: effectifDesCarreaux(exo),
    placeholder: 'Ex : 30',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'total',
    libelle: <>Combien de {exo.contexte.sujet} le tableau compte-t-il en tout ?</>,
    attendu: total(exo),
    placeholder: 'Ex : 95',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'echelle',
    libelle: (
      <>
        La feuille ne permet que <strong>{exo.carreauxDisponibles} carreaux</strong> de hauteur. Quelle est la
        plus petite échelle qui fasse tenir tous les bâtons ?
      </>
    ),
    attendu: `un carreau = ${echelleAdaptee(exo)}`,
    enLigne: true,
    options: melanger(
      [...new Set([echelleAdaptee(exo), 1, 2, 5, 10, 20])].slice(0, 4).map((e) => ({
        valeur: `un carreau = ${e}`,
        contenu: <>un carreau = {e}</>,
      }))
    ),
  },
];

/* ===== Affichage ===== */

function TableauSource({ exo }: { exo: Exercice }) {
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">Catégorie</th>
            {exo.serie.map((c) => (
              <th scope="col" key={c.nom}>
                {c.nom}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Effectif</th>
            {exo.serie.map((c) => (
              <td key={c.nom}>{c.effectif}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function ConstruireUnDiagramme() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const eff = effectifDemande(exo);
  const h = hauteurDemandee(exo);
  const effCarreaux = effectifDesCarreaux(exo);
  const t = total(exo);
  const max = plusGrande(exo.serie);
  const adaptee = echelleAdaptee(exo);
  const hauteurMax = max.effectif / adaptee;
  const tropPetite = echellesPossibles(exo)
    .filter((e) => e < adaptee)
    .pop();

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Voici les {exo.contexte.titre}. Il s'agit maintenant de construire le diagramme en bâtons
          correspondant : pour chaque catégorie, il faut calculer la <strong>hauteur du bâton</strong>, en
          carreaux.
        </p>
        <div className="exercice-formule">
          hauteur en carreaux = effectif ÷ valeur d'un carreau
        </div>
      </Enonce>
      <TableauSource exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {h} carreaux pour « {exo.demandee} », {effCarreaux} pour {exo.carreaux} carreaux, {t}{' '}
            {exo.contexte.sujet} au total, et l'échelle « un carreau = {adaptee} » convient.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La hauteur d'un bâton.</strong> « {exo.demandee} » compte {eff}{' '}
              {exo.contexte.sujet}, et un carreau en vaut {exo.pas}. On divise : {eff} ÷ {exo.pas} ={' '}
              <strong>{h} carreaux</strong>.
            </li>
            <li>
              <strong>Le chemin inverse.</strong> Pour retrouver un effectif à partir d'une hauteur, on
              multiplie : {exo.carreaux} × {exo.pas} = <strong>{effCarreaux}</strong>. Construire et lire un
              diagramme, ce sont les deux sens d'une même proportionnalité.
            </li>
            <li>
              <strong>Le total.</strong> {exo.serie.map((c) => c.effectif).join(' + ')} = <strong>{t}</strong>.
              Remarque qu'aucun bâton ne représente ce total : un diagramme en bâtons montre la répartition, pas
              la somme.
            </li>
            <li>
              <strong>Le choix de l'échelle.</strong> Le plus grand effectif est {max.effectif} (« {max.nom} »).
              Avec {exo.carreauxDisponibles} carreaux disponibles, il faut que {max.effectif} ÷ échelle reste
              inférieur ou égal à {exo.carreauxDisponibles}.
              {tropPetite !== undefined ? (
                <>
                  {' '}
                  Avec « un carreau = {tropPetite} », {exo.carreauxDisponibles} carreaux ne représenteraient que{' '}
                  {tropPetite * exo.carreauxDisponibles}, alors qu'il en faut {max.effectif} : trop juste.
                </>
              ) : null}{' '}
              Avec « un carreau = {adaptee} », il en faut {hauteurMax} : cela tient. C'est donc la plus petite
              échelle qui convienne, et c'est elle qu'on choisit, parce qu'une échelle plus grande écraserait le
              diagramme.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Pour construire, on <strong>divise</strong> ; pour lire, on <strong>multiplie</strong>. Le sens de
              l'opération change, le nombre qui sert d'échelle reste le même.
            </li>
            <li>
              Choisis l'échelle en regardant d'abord <strong>le plus grand effectif</strong> : c'est lui qui
              décide de la place nécessaire.
            </li>
            <li>
              Une bonne échelle occupe presque toute la hauteur disponible. Un diagramme dont le plus grand
              bâton fait deux carreaux ne se lit pas.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
