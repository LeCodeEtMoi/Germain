import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { libelles, type Categorie } from './_commun.ts';

/**
 * Exercice : du tableau d'effectifs au pourcentage.
 *
 *   Un pourcentage répond à « combien sur 100 ? ». L'effectif total est
 *   choisi parmi 20, 25 et 50, qui divisent 100 : tous les pourcentages
 *   tombent juste, sans arrondi à expliquer.
 */

/* ===== Logique ===== */

const SONDAGES = [
  { question: 'Comment viens-tu au collège ?', sujet: 'élèves' },
  { question: 'Quel atelier as-tu choisi ?', sujet: 'élèves' },
  { question: 'Quel rayon as-tu emprunté ?', sujet: 'emprunts' },
];

export type Exercice = {
  serie: Categorie[];
  total: number;
  /** Les deux catégories dont on demande le pourcentage. */
  demandees: [string, string];
  /** La catégorie dont on donne le pourcentage pour retrouver l'effectif. */
  inverse: string;
  sondage: (typeof SONDAGES)[number];
};

export function genererExercice(): Exercice {
  const total = choisir([20, 25, 50]);
  const noms = libelles(4);

  // On partage le total en quatre parts non nulles, toutes différentes.
  let parts: number[] = [];
  for (;;) {
    const coupures = melanger(Array.from({ length: total - 1 }, (_, i) => i + 1)).slice(0, 3).sort((a, b) => a - b);
    parts = [coupures[0], coupures[1] - coupures[0], coupures[2] - coupures[1], total - coupures[2]];
    if (parts.every((p) => p >= 2) && new Set(parts).size === 4) break;
  }

  const serie = noms.map((nom, i) => ({ nom, effectif: parts[i] }));
  const [a, b, c] = melanger(serie);
  return {
    serie,
    total,
    demandees: [a.nom, b.nom],
    inverse: c.nom,
    sondage: choisir(SONDAGES),
  };
}

const effectifDe = (exo: Exercice, nom: string) => exo.serie.find((c) => c.nom === nom)!.effectif;

export const pourcentage = (exo: Exercice, nom: string) => (effectifDe(exo, nom) * 100) / exo.total;
export const effectifInverse = (exo: Exercice) => effectifDe(exo, exo.inverse);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'pct1',
    libelle: (
      <>
        Quel pourcentage des {exo.sondage.sujet} représente « <strong>{exo.demandees[0]}</strong> » ?
      </>
    ),
    attendu: pourcentage(exo, exo.demandees[0]),
    placeholder: 'Ex : 24',
    aide: 'Un nombre entier, sans le signe %.',
  },
  {
    type: 'nombre',
    id: 'pct2',
    libelle: (
      <>
        Et « <strong>{exo.demandees[1]}</strong> » ?
      </>
    ),
    attendu: pourcentage(exo, exo.demandees[1]),
    placeholder: 'Ex : 36',
    aide: 'Un nombre entier, sans le signe %.',
  },
  {
    type: 'nombre',
    id: 'somme',
    libelle: <>Si l'on additionne les pourcentages des quatre catégories, que doit-on trouver ?</>,
    attendu: 100,
    placeholder: 'Ex : 100',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'inverse',
    libelle: (
      <>
        « {exo.inverse} » représente <strong>{pourcentage(exo, exo.inverse)} %</strong> du total. Combien cela
        fait-il de {exo.sondage.sujet} ?
      </>
    ),
    attendu: effectifInverse(exo),
    placeholder: 'Ex : 12',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

function TableauSondage({ exo }: { exo: Exercice }) {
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
            {exo.serie.map((c) => (
              <td key={c.nom}>{c.effectif}</td>
            ))}
            <td>{exo.total}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function DuTableauAuPourcentage() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const coefficient = 100 / exo.total;
  const e1 = effectifDe(exo, exo.demandees[0]);
  const p1 = pourcentage(exo, exo.demandees[0]);
  const e2 = effectifDe(exo, exo.demandees[1]);
  const p2 = pourcentage(exo, exo.demandees[1]);
  const pInv = pourcentage(exo, exo.inverse);
  const eInv = effectifInverse(exo);
  const sommePct = exo.serie.map((c) => pourcentage(exo, c.nom));

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          On a posé la question « {exo.sondage.question} » à {exo.total} {exo.sondage.sujet}. Pour comparer
          facilement, on convertit les effectifs en <strong>pourcentages</strong> : combien cela ferait-il sur
          100 ?
        </p>
        <div className="exercice-formule">
          pourcentage = effectif × 100 ÷ effectif total
        </div>
        <p>
          C'est une proportionnalité : le total {exo.total} devient 100, donc chaque effectif est multiplié par{' '}
          100 ÷ {exo.total} = <strong>{coefficient}</strong>.
        </p>
      </Enonce>
      <TableauSondage exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {p1} % pour « {exo.demandees[0]} », {p2} % pour « {exo.demandees[1]} », 100 % en tout, et{' '}
            {eInv} {exo.sondage.sujet} pour « {exo.inverse} ».
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le coefficient.</strong> Le total {exo.total} doit devenir 100, donc on multiplie tous les
              effectifs par 100 ÷ {exo.total} = <strong>{coefficient}</strong>. Ce coefficient sert pour toutes
              les colonnes, c'est ce qui rend le calcul rapide.
            </li>
            <li>
              <strong>Le premier pourcentage.</strong> « {exo.demandees[0]} » compte {e1}{' '}
              {exo.sondage.sujet}, donc {e1} × {coefficient} = <strong>{p1} %</strong>.
            </li>
            <li>
              <strong>Le second.</strong> {e2} × {coefficient} = <strong>{p2} %</strong>.
            </li>
            <li>
              <strong>La somme.</strong> Les quatre catégories couvrent tout le sondage, donc leurs pourcentages
              font <strong>100 %</strong> : {sommePct.join(' + ')} = 100. C'est la vérification à faire
              systématiquement.
            </li>
            <li>
              <strong>Le chemin inverse.</strong> Pour revenir à un effectif, on divise par le coefficient :{' '}
              {pInv} ÷ {coefficient} = <strong>{eInv}</strong>. On peut aussi raisonner directement :{' '}
              {pInv} % de {exo.total}, c'est {exo.total} × {pInv} ÷ 100 = {eInv}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Un pourcentage se rapporte <strong>toujours au total</strong>. Sans connaître l'effectif total, un
              effectif seul ne se convertit pas.
            </li>
            <li>
              La somme des pourcentages de toutes les catégories doit faire 100. Si tu trouves autre chose, l'un
              des calculs est faux.
            </li>
            <li>
              Un pourcentage n'est pas un effectif : {p1} % ne veut pas dire {p1}{' '}
              {exo.sondage.sujet}, sauf si le total valait précisément 100.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
