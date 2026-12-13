import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { indicatriceEuler, inversiblesDe } from './_arithmetique.ts';
import { ordreDe, sousGroupe } from './_asymetrique.ts';

/**
 * Exercice : un groupe qui n'est pas cyclique.
 *
 *   Pour certains modules, aucun élément n'atteint l'ordre φ(n) : le groupe
 *   des inversibles ne peut pas être engendré par un seul élément. C'est le
 *   contre-exemple indispensable avant Diffie-Hellman, qui exige au
 *   contraire un générateur.
 */

/* ===== Logique ===== */

/** Des modules dont le groupe des inversibles n'est PAS cyclique. */
const MODULES = [8, 12, 15, 16, 20, 21, 24] as const;

export type Exercice = {
  n: number;
  /** Deux éléments dont on demande l'ordre. */
  a: number;
  b: number;
};

export function genererExercice(): Exercice {
  const n = choisir(MODULES);
  const candidats = inversiblesDe(n).filter((x) => x !== 1);

  // On préfère deux éléments d'ordres différents, plus parlants. Mais dans
  // (Z/8Z)ˣ, (Z/12Z)ˣ ou (Z/24Z)ˣ tous les éléments sont d'ordre 2 : il ne
  // faut donc pas boucler indéfiniment à les chercher.
  const paires: [number, number][] = [];
  for (let i = 0; i < candidats.length; i++) {
    for (let j = i + 1; j < candidats.length; j++) {
      if (ordreDe(candidats[i], n) !== ordreDe(candidats[j], n)) paires.push([candidats[i], candidats[j]]);
    }
  }
  if (paires.length > 0) {
    const [a, b] = choisir(paires);
    return { n, a, b };
  }
  const [a, b] = melanger(candidats).slice(0, 2);
  return { n, a, b };
}

export const phiDeN = (exo: Exercice) => indicatriceEuler(exo.n);
export const ordreDeA = (exo: Exercice) => ordreDe(exo.a, exo.n)!;
export const ordreDeB = (exo: Exercice) => ordreDe(exo.b, exo.n)!;

/** Le plus grand ordre atteint dans le groupe : l'exposant du groupe. */
export const ordreMaximal = (exo: Exercice) =>
  Math.max(...inversiblesDe(exo.n).map((x) => ordreDe(x, exo.n)!));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'taille',
    libelle: (
      <>
        Combien <MathTex tex={`G = (\\mathbb{Z}/${exo.n}\\mathbb{Z})^{\\times}`} /> compte-t-il d'éléments ?
      </>
    ),
    attendu: phiDeN(exo),
    placeholder: 'Ex : 8',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'ordreA',
    libelle: <>Quel est l'ordre de <strong>{exo.a}</strong> dans G ?</>,
    attendu: ordreDeA(exo),
    placeholder: 'Ex : 2',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'ordreB',
    libelle: <>Et celui de <strong>{exo.b}</strong> ?</>,
    attendu: ordreDeB(exo),
    placeholder: 'Ex : 4',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'maximal',
    libelle: <>Quel est le plus grand ordre atteint par un élément de G ?</>,
    attendu: ordreMaximal(exo),
    placeholder: 'Ex : 4',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'cyclique',
    libelle: <>G est-il cyclique, c'est-à-dire engendré par un seul de ses éléments ?</>,
    attendu: `non, aucun élément n'atteint l'ordre ${phiDeN(exo)}`,
    options: melanger([
      `non, aucun élément n'atteint l'ordre ${phiDeN(exo)}`,
      `oui, puisque tous les ordres divisent ${phiDeN(exo)}`,
      `oui, dès que ${exo.n} n'est pas premier`,
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
];

/* ===== Affichage ===== */

export default function GroupeNonCyclique() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const inv = inversiblesDe(exo.n);
  const phi = phiDeN(exo);
  const oA = ordreDeA(exo);
  const oB = ordreDeB(exo);
  const maxi = ordreMaximal(exo);
  const tableau = inv.map((x) => ({ x, ordre: ordreDe(x, exo.n)!, groupe: sousGroupe(x, exo.n) }));

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Un groupe est dit <strong>cyclique</strong> lorsqu'un seul de ses éléments suffit à l'engendrer :
          toutes ses puissances successives finissent par parcourir le groupe entier. Pour les modules premiers,
          c'est toujours le cas. Pour les autres, pas forcément.
        </p>
        <p>
          On examine ici <MathTex tex={`G = (\\mathbb{Z}/${exo.n}\\mathbb{Z})^{\\times}`} />. La méthode est
          systématique : on calcule l'ordre de chaque élément, et l'on regarde si l'un d'eux atteint la taille
          du groupe.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            G compte {phi} éléments, mais aucun ne dépasse l'ordre {maxi} : il n'est pas cyclique.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Les éléments de G.</strong> Ce sont les entiers premiers avec {exo.n} :{' '}
              {inv.join(', ')} — soit <strong>{phi}</strong> éléments.
            </li>
            <li>
              <strong>Les deux ordres demandés.</strong> {exo.a} est d'ordre <strong>{oA}</strong> et{' '}
              {exo.b} d'ordre <strong>{oB}</strong>. Tous deux divisent bien {phi}, conformément au théorème de
              Lagrange.
            </li>
            <li>
              <strong>Tous les sous-groupes.</strong>
              <pre className="exercice-code">
                {tableau
                  .map(({ x, ordre, groupe }) => `<${x}> = {${groupe.join(', ')}}   ordre ${ordre}`)
                  .join('\n')}
              </pre>
              Le plus grand ordre atteint est <strong>{maxi}</strong>.
            </li>
            <li>
              <strong>La conclusion.</strong> Pour que G soit cyclique, il faudrait un élément d'ordre{' '}
              {phi}. Or le maximum est {maxi}, strictement inférieur à {phi} :{' '}
              <strong>G n'est pas cyclique</strong>. Aucun élément ne peut à lui seul engendrer le groupe — la
              liste de ses générateurs est vide, comme le montre le tableau ci-dessus.
            </li>
            <li>
              <strong>Pourquoi cela compte.</strong> Le protocole de Diffie-Hellman repose sur un générateur
              dont les puissances couvrent tout le groupe. Dans un groupe comme celui-ci, les clés possibles
              seraient confinées à un sous-groupe bien plus petit, et une recherche exhaustive deviendrait
              beaucoup plus facile. C'est pourquoi on travaille modulo un nombre <strong>premier</strong>.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Pour montrer qu'un groupe <strong>n'est pas</strong> cyclique, il faut examiner{' '}
              <strong>tous</strong> les éléments : un seul générateur suffirait à infirmer la conclusion.
            </li>
            <li>
              Les ordres divisent toujours {phi}, mais la réciproque est fausse : ce n'est pas parce que{' '}
              {phi} a un diviseur qu'un élément atteint cet ordre.
            </li>
            <li>
              Repère rapide : <MathTex tex={`(\\mathbb{Z}/n\\mathbb{Z})^{\\times}`} /> est cyclique seulement
              pour <MathTex tex="n = 1, 2, 4, p^k" /> ou <MathTex tex="2p^k" /> avec{' '}
              <MathTex tex="p" /> premier impair. {exo.n} n'est d'aucune de ces formes.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
