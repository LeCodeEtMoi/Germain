import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { doubleEntree, totalColonne, totalGeneral, totalLigne, type DoubleEntree } from './_commun.ts';

/**
 * Exercice : le tableau à double entrée.
 *
 *   Une case se lit au croisement d'une ligne et d'une colonne. L'exercice
 *   demande une case, un total de ligne, un total de colonne, puis le total
 *   général — que l'on peut obtenir par les lignes ou par les colonnes, et
 *   c'est justement la vérification.
 */

/* ===== Logique ===== */

const SITUATIONS = [
  {
    quoi: 'Le collège a relevé le mode de transport de ses élèves, classe par classe.',
    lignes: ['6e A', '6e B', '6e C'],
    colonnes: ['à pied', 'à vélo', 'en bus'],
    unite: 'élèves',
  },
  {
    quoi: 'La médiathèque a compté les emprunts du mois, rayon par rayon.',
    lignes: ['Semaine 1', 'Semaine 2', 'Semaine 3'],
    colonnes: ['romans', 'BD', 'revues'],
    unite: 'emprunts',
  },
  {
    quoi: "L'association sportive a noté les inscriptions de l'année.",
    lignes: ['Lundi', 'Mercredi', 'Vendredi'],
    colonnes: ['escalade', 'natation', 'volley'],
    unite: 'inscriptions',
  },
];

export type Exercice = {
  table: DoubleEntree;
  /** La case demandée. */
  ligneCase: number;
  colonneCase: number;
  /** La ligne et la colonne dont on demande le total. */
  ligneTotal: number;
  colonneTotal: number;
  situation: (typeof SITUATIONS)[number];
};

export function genererExercice(): Exercice {
  const situation = choisir(SITUATIONS);
  return {
    table: doubleEntree(situation.lignes, situation.colonnes, 2, 24),
    ligneCase: entier(0, situation.lignes.length - 1),
    colonneCase: entier(0, situation.colonnes.length - 1),
    ligneTotal: entier(0, situation.lignes.length - 1),
    colonneTotal: entier(0, situation.colonnes.length - 1),
    situation,
  };
}

export const valeurCase = (exo: Exercice) => exo.table.cases[exo.ligneCase][exo.colonneCase];
export const sommeLigne = (exo: Exercice) => totalLigne(exo.table, exo.ligneTotal);
export const sommeColonne = (exo: Exercice) => totalColonne(exo.table, exo.colonneTotal);
export const sommeGenerale = (exo: Exercice) => totalGeneral(exo.table);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'case',
    libelle: (
      <>
        Combien y a-t-il de {exo.situation.unite} pour «{' '}
        <strong>{exo.situation.lignes[exo.ligneCase]}</strong> » et «{' '}
        <strong>{exo.situation.colonnes[exo.colonneCase]}</strong> » ?
      </>
    ),
    attendu: valeurCase(exo),
    placeholder: 'Ex : 14',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'ligne',
    libelle: (
      <>
        Quel est le total de la ligne « <strong>{exo.situation.lignes[exo.ligneTotal]}</strong> » ?
      </>
    ),
    attendu: sommeLigne(exo),
    placeholder: 'Ex : 46',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'colonne',
    libelle: (
      <>
        Quel est le total de la colonne « <strong>{exo.situation.colonnes[exo.colonneTotal]}</strong> » ?
      </>
    ),
    attendu: sommeColonne(exo),
    placeholder: 'Ex : 38',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'general',
    libelle: <>Et le total général ?</>,
    attendu: sommeGenerale(exo),
    placeholder: 'Ex : 132',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

function TableauDouble({ exo }: { exo: Exercice }) {
  const { table } = exo;
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">{exo.situation.unite.charAt(0).toUpperCase() + exo.situation.unite.slice(1)}</th>
            {table.colonnes.map((c) => (
              <th scope="col" key={c}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.lignes.map((l, i) => (
            <tr key={l}>
              <th scope="row">{l}</th>
              {table.colonnes.map((c, j) => (
                <td key={c}>{table.cases[i][j]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function TableauADoubleEntree() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { table } = exo;
  const v = valeurCase(exo);
  const sl = sommeLigne(exo);
  const sc = sommeColonne(exo);
  const sg = sommeGenerale(exo);
  const detailLigne = table.cases[exo.ligneTotal].join(' + ');
  const detailColonne = table.cases.map((l) => l[exo.colonneTotal]).join(' + ');
  const parLignes = table.lignes.map((_, i) => totalLigne(table, i));
  const parColonnes = table.colonnes.map((_, j) => totalColonne(table, j));

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          {exo.situation.quoi} Dans un <strong>tableau à double entrée</strong>, chaque case se lit au croisement
          d'une ligne et d'une colonne : elle compte les {exo.situation.unite} qui vérifient{' '}
          <strong>les deux conditions à la fois</strong>.
        </p>
      </Enonce>
      <TableauDouble exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {v} à l'intersection, {sl} pour la ligne, {sc} pour la colonne, et {sg} au total.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Lire une case.</strong> On suit la ligne «{' '}
              {exo.situation.lignes[exo.ligneCase]} » jusqu'à la colonne «{' '}
              {exo.situation.colonnes[exo.colonneCase]} » : la case vaut <strong>{v}</strong>. Ces{' '}
              {v} {exo.situation.unite} vérifient les deux conditions en même temps.
            </li>
            <li>
              <strong>Le total d'une ligne.</strong> On additionne toutes les cases de la ligne :{' '}
              {detailLigne} = <strong>{sl}</strong>.
            </li>
            <li>
              <strong>Le total d'une colonne.</strong> Cette fois on descend : {detailColonne} ={' '}
              <strong>{sc}</strong>.
            </li>
            <li>
              <strong>Le total général, de deux façons.</strong> En additionnant les totaux de lignes :{' '}
              {parLignes.join(' + ')} = {sg}. Ou ceux des colonnes : {parColonnes.join(' + ')} = {sg}. Les deux
              doivent donner le même nombre, <strong>{sg}</strong> — c'est la meilleure vérification d'un
              tableau à double entrée.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Suis la ligne avec le doigt et descends la colonne : la case cherchée est à leur{' '}
              <strong>croisement</strong>. Se tromper de case est l'erreur la plus courante.
            </li>
            <li>
              Un total de ligne ne se lit pas dans le tableau, il se <strong>calcule</strong>. Ici aucune colonne
              « Total » n'est donnée : c'est à toi de l'obtenir.
            </li>
            <li>
              Termine toujours par la double vérification du total général. Si les deux chemins ne donnent pas la
              même chose, une addition est fausse.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
