import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { libelles, type Categorie } from './_commun.ts';

/**
 * Exercice : un problème de gestion de données en plusieurs étapes.
 *
 *   Il rassemble tout le chapitre : compléter un tableau à partir du total,
 *   convertir un effectif en pourcentage, préparer un diagramme en bâtons, et
 *   choisir la représentation adaptée à la question posée.
 *
 *   Le total vaut 200 et les effectifs sont des dizaines : pourcentages et
 *   hauteurs de bâtons tombent tous juste.
 */

/* ===== Logique ===== */

const ENQUETES = [
  { quoi: 'les 200 élèves du collège', sujet: 'élèves', question: 'Quel atelier as-tu choisi cette année ?' },
  { quoi: 'les 200 emprunts du mois', sujet: 'emprunts', question: 'Quel rayon a été emprunté ?' },
  { quoi: 'les 200 réponses au sondage', sujet: 'réponses', question: 'Quelle activité préfères-tu ?' },
];

export type Exercice = {
  serie: Categorie[];
  total: number;
  /** L'indice de la catégorie dont l'effectif est masqué. */
  masquee: number;
  /** La catégorie dont on demande le pourcentage. */
  pourPourcentage: string;
  /** La catégorie dont on demande la hauteur du bâton. */
  pourBaton: string;
  /** Ce que vaut un carreau. */
  pas: number;
  enquete: (typeof ENQUETES)[number];
};

export function genererExercice(): Exercice {
  const total = 200;
  const pas = 10;
  const candidats = [20, 30, 40, 50, 60, 70, 80];

  // Quatre dizaines distinctes dont la somme fait exactement 200.
  let parts: number[] = [];
  for (;;) {
    const tirage = melanger(candidats).slice(0, 4);
    if (tirage.reduce((a, b) => a + b, 0) === total) {
      parts = tirage;
      break;
    }
  }

  const noms = libelles(4);
  const serie = noms.map((nom, i) => ({ nom, effectif: parts[i] }));
  const [a, b] = melanger(serie);
  return {
    serie,
    total,
    masquee: entier(0, serie.length - 1),
    pourPourcentage: a.nom,
    pourBaton: b.nom,
    pas,
    enquete: choisir(ENQUETES),
  };
}

const effectifDe = (exo: Exercice, nom: string) => exo.serie.find((c) => c.nom === nom)!.effectif;

export const effectifManquant = (exo: Exercice) => exo.serie[exo.masquee].effectif;
export const pourcentageDemande = (exo: Exercice) => (effectifDe(exo, exo.pourPourcentage) * 100) / exo.total;
export const hauteurBaton = (exo: Exercice) => effectifDe(exo, exo.pourBaton) / exo.pas;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'manquant',
    libelle: (
      <>
        Le tableau est incomplet. Quel est l'effectif de « <strong>{exo.serie[exo.masquee].nom}</strong> » ?
      </>
    ),
    attendu: effectifManquant(exo),
    placeholder: 'Ex : 40',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'pourcentage',
    libelle: (
      <>
        Quel pourcentage du total représente « <strong>{exo.pourPourcentage}</strong> » ?
      </>
    ),
    attendu: pourcentageDemande(exo),
    placeholder: 'Ex : 25',
    aide: 'Un nombre entier, sans le signe %.',
  },
  {
    type: 'nombre',
    id: 'baton',
    libelle: (
      <>
        On construit un diagramme en bâtons où <strong>un carreau vaut {exo.pas}</strong>. Combien de carreaux
        doit mesurer le bâton de « <strong>{exo.pourBaton}</strong> » ?
      </>
    ),
    attendu: hauteurBaton(exo),
    placeholder: 'Ex : 6',
    aide: 'Un nombre entier de carreaux.',
  },
  {
    type: 'choix',
    id: 'representation',
    libelle: (
      <>
        On veut montrer d'un coup d'œil <strong>quelle part du total</strong> chaque réponse représente. Quelle
        représentation choisir ?
      </>
    ),
    attendu: 'un diagramme circulaire',
    options: melanger([
      'un diagramme circulaire',
      'un graphique avec une courbe',
      'une simple liste des effectifs',
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
];

/* ===== Affichage ===== */

function TableauIncomplet({ exo }: { exo: Exercice }) {
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">Réponse</th>
            {exo.serie.map((c) => (
              <th scope="col" key={c.nom}>
                {c.nom}
              </th>
            ))}
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Effectif</th>
            {exo.serie.map((c, i) => (
              <td key={c.nom}>{i === exo.masquee ? '?' : c.effectif}</td>
            ))}
            <td>{exo.total}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function SyntheseGestionDeDonnees() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const connus = exo.serie.filter((_, i) => i !== exo.masquee);
  const sommeConnus = connus.reduce((t, c) => t + c.effectif, 0);
  const manquant = effectifManquant(exo);
  const pct = pourcentageDemande(exo);
  const effPct = effectifDe(exo, exo.pourPourcentage);
  const effBaton = effectifDe(exo, exo.pourBaton);
  const h = hauteurBaton(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          On a interrogé {exo.enquete.quoi} : « {exo.enquete.question} ». Les réponses sont rangées dans le
          tableau ci-dessous, mais une case a été effacée.
        </p>
        <p>Les quatre questions s'enchaînent : la première réponse sert aux suivantes.</p>
      </Enonce>
      <TableauIncomplet exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {manquant} pour « {exo.serie[exo.masquee].nom} », {pct} % pour « {exo.pourPourcentage} », un bâton
            de {h} carreaux pour « {exo.pourBaton} », et le diagramme circulaire pour montrer les parts.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'effectif manquant.</strong> Les trois effectifs lisibles donnent{' '}
              {connus.map((c) => c.effectif).join(' + ')} = {sommeConnus}. Comme le total vaut{' '}
              {exo.total}, il reste {exo.total} − {sommeConnus} = <strong>{manquant}</strong>.
            </li>
            <li>
              <strong>Le pourcentage.</strong> « {exo.pourPourcentage} » compte {effPct}{' '}
              {exo.enquete.sujet} sur {exo.total}. Le total {exo.total} doit devenir 100, donc on divise par 2 :{' '}
              {effPct} ÷ 2 = <strong>{pct} %</strong>. Autrement dit, {effPct} × 100 ÷ {exo.total} = {pct}.
            </li>
            <li>
              <strong>La hauteur du bâton.</strong> « {exo.pourBaton} » compte {effBaton}{' '}
              {exo.enquete.sujet}, et un carreau en vaut {exo.pas} : {effBaton} ÷ {exo.pas} ={' '}
              <strong>{h} carreaux</strong>.
            </li>
            <li>
              <strong>Le choix de la représentation.</strong> La question porte sur la{' '}
              <em>part de chacun dans le tout</em> : c'est exactement ce que montre un{' '}
              <strong>diagramme circulaire</strong>, où le disque entier représente les {exo.total}{' '}
              {exo.enquete.sujet}. Un diagramme en bâtons compare des effectifs entre eux, mais ne fait pas voir
              le tout ; une courbe ne conviendrait pas non plus, car elle sert à suivre une évolution, et les
              réponses d'un sondage ne se suivent pas dans le temps.
            </li>
            <li>
              <strong>La vérification.</strong> {exo.serie.map((c) => c.effectif).join(' + ')} ={' '}
              {exo.total}. Le tableau complété retombe bien sur le total annoncé.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Une case manquante se retrouve toujours par <strong>soustraction à partir du total</strong>, jamais
              en devinant.
            </li>
            <li>
              Remplis le tableau en entier avant de passer à la suite : les trois questions suivantes en
              dépendent.
            </li>
            <li>
              Chaque représentation a son usage. Bâtons pour <strong>comparer</strong>, disque pour montrer des{' '}
              <strong>parts d'un tout</strong>, courbe pour suivre une <strong>évolution</strong>.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
