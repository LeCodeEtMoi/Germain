import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { type Colonne } from './_commun.ts';

/**
 * Exercice : compléter un tableau de proportionnalité.
 *
 *   Trois cases manquent, choisies pour qu'aucune méthode unique ne suffise :
 *   l'une se trouve avec le coefficient, l'autre en remontant (division),
 *   la troisième en additionnant deux colonnes connues.
 */

/* ===== Logique ===== */

const CONTEXTES = [
  { haut: 'Nombre de billets', bas: 'Prix (€)', unite: '€' },
  { haut: 'Nombre de sachets', bas: 'Masse (g)', unite: 'g' },
  { haut: 'Nombre de bouteilles', bas: 'Volume (cL)', unite: 'cL' },
  { haut: 'Nombre de lots', bas: 'Nombre de pièces', unite: 'pièces' },
];

export type Exercice = {
  coefficient: number;
  hauts: number[];
  /** Les indices des colonnes dont la valeur du bas est masquée. */
  masquesBas: number[];
  /** L'indice de la colonne dont la valeur du HAUT est masquée. */
  masqueHaut: number;
  contexte: (typeof CONTEXTES)[number];
};

export function genererExercice(): Exercice {
  const coefficient = entier(3, 15);
  // Quatre antécédents distincts, dont deux dont la somme est un troisième :
  // la linéarité additive devient utilisable.
  const a = entier(2, 5);
  const b = entier(6, 9);
  let quatrieme = entier(12, 20);
  while (quatrieme === a + b) quatrieme = entier(12, 20);
  const hauts = melanger([a, b, a + b, quatrieme]);

  const indices = melanger([0, 1, 2, 3]);
  return {
    coefficient,
    hauts,
    masquesBas: [indices[0], indices[1]].sort((x, y) => x - y),
    masqueHaut: indices[2],
    contexte: choisir(CONTEXTES),
  };
}

export const colonnes = (exo: Exercice): Colonne[] =>
  exo.hauts.map((h) => ({ haut: h, bas: h * exo.coefficient }));

export const questions = (exo: Exercice): Question[] => {
  const cols = colonnes(exo);
  const [m1, m2] = exo.masquesBas;
  return [
    {
      type: 'nombre',
      id: 'bas1',
      libelle: (
        <>
          Quelle valeur manque dans la colonne n° {m1 + 1}, en bas ?
        </>
      ),
      attendu: cols[m1].bas,
      placeholder: 'Ex : 42',
      aide: `Un nombre entier, en ${exo.contexte.unite}.`,
    },
    {
      type: 'nombre',
      id: 'bas2',
      libelle: (
        <>
          Et dans la colonne n° {m2 + 1}, en bas ?
        </>
      ),
      attendu: cols[m2].bas,
      placeholder: 'Ex : 90',
      aide: `Un nombre entier, en ${exo.contexte.unite}.`,
    },
    {
      type: 'nombre',
      id: 'haut',
      libelle: (
        <>
          Dans la colonne n° {exo.masqueHaut + 1}, c'est la valeur du <strong>haut</strong> qui manque. Combien
          vaut-elle ?
        </>
      ),
      attendu: cols[exo.masqueHaut].haut,
      placeholder: 'Ex : 6',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'coefficient',
      libelle: <>Quel est le coefficient de proportionnalité de ce tableau ?</>,
      attendu: exo.coefficient,
      placeholder: 'Ex : 7',
      aide: 'Un nombre entier.',
    },
  ];
};

/* ===== Affichage ===== */

function TableauLacunaire({ exo }: { exo: Exercice }) {
  const cols = colonnes(exo);
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">Colonne</th>
            {cols.map((_, i) => (
              <th scope="col" key={i}>
                {i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">{exo.contexte.haut}</th>
            {cols.map((c, i) => (
              <td key={i}>{i === exo.masqueHaut ? '?' : c.haut}</td>
            ))}
          </tr>
          <tr>
            <th scope="row">{exo.contexte.bas}</th>
            {cols.map((c, i) => (
              <td key={i}>{exo.masquesBas.includes(i) ? '?' : c.bas}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function CompleterUnTableau() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const cols = colonnes(exo);
  const [m1, m2] = exo.masquesBas;
  const mh = exo.masqueHaut;
  // Une colonne entièrement visible, qui sert à lire le coefficient.
  const visible = cols.findIndex((_, i) => i !== mh && !exo.masquesBas.includes(i));
  const temoin = cols[visible];

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans un tableau de proportionnalité, toutes les colonnes sont liées par le même coefficient. Il suffit
          donc d'<strong>une seule colonne complète</strong> pour reconstituer tout le reste.
        </p>
        <div className="exercice-formule">
          valeur du bas = valeur du haut × coefficient
          <br />
          valeur du haut = valeur du bas ÷ coefficient
        </div>
      </Enonce>
      <TableauLacunaire exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            Le coefficient vaut {exo.coefficient}, et le tableau complet donne {cols[m1].bas},{' '}
            {cols[m2].bas} et {cols[mh].haut}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Trouver le coefficient d'abord.</strong> La colonne n° {visible + 1} est entièrement
              lisible : {temoin.bas} ÷ {temoin.haut} = <strong>{exo.coefficient}</strong>. Tout le tableau va en
              découler.
            </li>
            <li>
              <strong>Les cases du bas.</strong> On multiplie la valeur du haut par le coefficient.
              <br />
              Colonne n° {m1 + 1} : {cols[m1].haut} × {exo.coefficient} = <strong>{cols[m1].bas}</strong>.
              <br />
              Colonne n° {m2 + 1} : {cols[m2].haut} × {exo.coefficient} = <strong>{cols[m2].bas}</strong>.
            </li>
            <li>
              <strong>La case du haut.</strong> Ici on remonte, donc on divise : {cols[mh].bas} ÷{' '}
              {exo.coefficient} = <strong>{cols[mh].haut}</strong>. C'est la même relation, parcourue dans
              l'autre sens.
            </li>
            <li>
              <strong>Une autre route possible.</strong> On peut aussi se passer du coefficient en combinant des
              colonnes : la colonne {cols[m1].haut} + {cols[m2].haut} aurait pour image{' '}
              {cols[m1].bas} + {cols[m2].bas} = {cols[m1].bas + cols[m2].bas}. Doubler, additionner ou prendre la
              moitié d'une colonne fait la même chose en bas qu'en haut.
            </li>
            <li>
              <strong>La vérification.</strong> Une fois le tableau rempli, chaque rapport bas ÷ haut doit donner{' '}
              {exo.coefficient} : {cols.map((c) => `${c.bas} ÷ ${c.haut}`).join(' ; ')}. Tous valent bien{' '}
              {exo.coefficient}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Cherche toujours une colonne <strong>complète</strong> pour démarrer. Sans elle, le coefficient
              reste inconnu et le tableau ne se complète pas.
            </li>
            <li>
              Multiplier pour descendre, diviser pour remonter. Confondre les deux donne un résultat beaucoup
              trop grand ou beaucoup trop petit — l'ordre de grandeur le révèle immédiatement.
            </li>
            <li>
              La linéarité est une aide précieuse quand le coefficient est compliqué : si tu connais les images
              de deux colonnes, tu connais celle de leur somme.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
