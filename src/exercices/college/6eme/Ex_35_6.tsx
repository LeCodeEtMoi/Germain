import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';

/**
 * Exercice : la linéarité, sans passer par le coefficient.
 *
 *   Le coefficient est ici volontairement laborieux (un décimal à trois
 *   chiffres), si bien que la voie rapide passe par les propriétés :
 *     - doubler, tripler, prendre la moitié d'une colonne ;
 *     - additionner deux colonnes connues.
 *
 *   Le but est que l'élève s'aperçoive qu'il n'a pas besoin du coefficient.
 */

/* ===== Logique ===== */

const CONTEXTES = [
  { haut: 'Nombre de briques', bas: 'Masse (g)' },
  { haut: 'Nombre de plaques', bas: 'Longueur (mm)' },
  { haut: 'Nombre de rouleaux', bas: 'Prix (centimes)' },
];

export type Exercice = {
  /** La colonne de référence : `base` unités valent `imageBase`. */
  base: number;
  imageBase: number;
  /** Le multiplicateur utilisé pour la linéarité multiplicative. */
  facteurDouble: number;
  contexte: (typeof CONTEXTES)[number];
};

export function genererExercice(): Exercice {
  const base = entier(3, 7);
  // Une image qui ne donne pas un coefficient entier : 7 briques → 463 g.
  let imageBase = entier(120, 900);
  while (imageBase % base === 0) imageBase = entier(120, 900);

  return {
    base,
    imageBase,
    facteurDouble: choisir([2, 3, 4, 10]),
    contexte: choisir(CONTEXTES),
  };
}

export const quantiteMultipliee = (exo: Exercice) => exo.base * exo.facteurDouble;
export const imageMultipliee = (exo: Exercice) => exo.imageBase * exo.facteurDouble;
export const sommeQuantites = (exo: Exercice) => exo.base + quantiteMultipliee(exo);
export const sommeImages = (exo: Exercice) => exo.imageBase + imageMultipliee(exo);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'multiplie',
    libelle: (
      <>
        Si {exo.base} unités correspondent à <strong>{exo.imageBase}</strong>, à combien correspondent{' '}
        {quantiteMultipliee(exo)} unités ?
      </>
    ),
    attendu: imageMultipliee(exo),
    placeholder: 'Ex : 926',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'somme',
    libelle: (
      <>
        Et à combien correspondent {sommeQuantites(exo)} unités ?
      </>
    ),
    attendu: sommeImages(exo),
    placeholder: 'Ex : 1389',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'methode',
    libelle: (
      <>
        Pour passer de {exo.base} à {sommeQuantites(exo)} unités, quelle propriété as-tu utilisée ?
      </>
    ),
    attendu: `on additionne les images de ${exo.base} et de ${quantiteMultipliee(exo)}`,
    options: melanger([
      `on additionne les images de ${exo.base} et de ${quantiteMultipliee(exo)}`,
      `on additionne ${exo.base} et ${quantiteMultipliee(exo)} aux images`,
      `on multiplie l'image de ${exo.base} par ${sommeQuantites(exo)}`,
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
  {
    type: 'choix',
    id: 'vraiFaux',
    libelle: (
      <>
        Dans un tableau de proportionnalité, si l'on ajoute 1 à une valeur du haut, l'image du bas augmente-t-elle
        de 1 ?
      </>
    ),
    attendu: 'non',
    enLigne: true,
    options: [
      { valeur: 'oui', contenu: <>Oui</> },
      { valeur: 'non', contenu: <>Non</> },
    ],
  },
];

/* ===== Affichage ===== */

export default function LineariteSansCoefficient() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const qMult = quantiteMultipliee(exo);
  const iMult = imageMultipliee(exo);
  const qSomme = sommeQuantites(exo);
  const iSomme = sommeImages(exo);
  const motFacteur =
    exo.facteurDouble === 2 ? 'doubler' : exo.facteurDouble === 3 ? 'tripler' : exo.facteurDouble === 4 ? 'quadrupler' : 'multiplier par 10';

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Il n'est pas toujours nécessaire de calculer le coefficient. Dans une situation de proportionnalité,
          deux propriétés suffisent souvent :
        </p>
        <div className="exercice-formule">
          multiplier une quantité par un nombre multiplie son image par le même nombre
          <br />
          additionner deux quantités additionne leurs images
        </div>
        <p>
          C'est particulièrement utile quand le coefficient tombe mal, comme ici : {exo.imageBase} ÷{' '}
          {exo.base} ne donne pas un nombre rond.
        </p>
      </Enonce>
      <div className="exercice-tableau-conteneur">
        <table className="exercice-tableau">
          <thead>
            <tr>
              <th scope="col">Colonne</th>
              <th scope="col">connue</th>
              <th scope="col">à trouver</th>
              <th scope="col">à trouver</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{exo.contexte.haut}</th>
              <td>{exo.base}</td>
              <td>{qMult}</td>
              <td>{qSomme}</td>
            </tr>
            <tr>
              <th scope="row">{exo.contexte.bas}</th>
              <td>{exo.imageBase}</td>
              <td>?</td>
              <td>?</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            {qMult} unités correspondent à {iMult}, et {qSomme} unités à {iSomme} — sans jamais avoir calculé le
            coefficient.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La linéarité multiplicative.</strong> {qMult} = {exo.base} × {exo.facteurDouble}, donc il
              suffit de {motFacteur} l'image : {exo.imageBase} × {exo.facteurDouble} ={' '}
              <strong>{iMult}</strong>.
            </li>
            <li>
              <strong>La linéarité additive.</strong> {qSomme} = {exo.base} + {qMult}, donc son image est la
              somme des deux images : {exo.imageBase} + {iMult} = <strong>{iSomme}</strong>.
            </li>
            <li>
              <strong>Nommer la propriété.</strong> On a bien{' '}
              <em>additionné les images de {exo.base} et de {qMult}</em>. Additionner les quantités du haut{' '}
              <strong>aux</strong> images n'aurait aucun sens : on ne mélange pas deux grandeurs différentes.
            </li>
            <li>
              <strong>Pourquoi « ajouter 1 » ne fait pas « ajouter 1 ».</strong> Ajouter 1 en haut ajoute en bas
              l'image de 1, c'est-à-dire le coefficient — ici {exo.imageBase} ÷ {exo.base}, qui n'est pas égal
              à 1. La proportionnalité conserve les multiplications et les sommes, pas les écarts de 1.
            </li>
            <li>
              <strong>Au passage.</strong> On aurait pu calculer le coefficient, {exo.imageBase} ÷{' '}
              {exo.base}, et s'en servir partout. Le résultat serait le même, mais avec des décimales à
              traîner à chaque étape : la linéarité évite ce détour.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Avant de calculer le coefficient, regarde si la quantité cherchée est un{' '}
              <strong>multiple</strong> ou une <strong>somme</strong> de quantités déjà connues. C'est souvent le
              cas, et c'est beaucoup plus rapide.
            </li>
            <li>
              Les deux lignes ne se mélangent jamais. On additionne des images entre elles, des quantités entre
              elles, mais jamais une quantité et une image.
            </li>
            <li>
              Les divisions marchent aussi : si tu connais l'image de {qMult}, tu retrouves celle de{' '}
              {exo.base} en divisant par {exo.facteurDouble}.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
