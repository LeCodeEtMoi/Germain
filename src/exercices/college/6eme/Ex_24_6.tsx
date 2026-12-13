import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, entier, melanger, useTirage, type Question } from './_commun.ts';
import {
  MathTex,
  estIrreductible,
  frac,
  fractionAmplifiee,
  fractionPropre,
  pgcd,
  simplifier,
  texF,
  verifierFractionExacte,
  type Fraction,
} from './_commun.ts';

/**
 * Exercice : simplifier une fraction.
 *
 *   Simplifier, c'est diviser le numérateur et le dénominateur par un même
 *   nombre. Une fraction est irréductible quand plus aucun nombre (autre que 1)
 *   ne divise les deux.
 *
 *   La vérification refuse une fraction égale mais pas réduite, et le dit :
 *   « c'est bien égal, mais on peut encore simplifier ».
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Une fraction simplifiable en une seule étape. */
  simple: Fraction;
  /** Une fraction dont le PGCD n'est pas évident : plusieurs étapes possibles. */
  coriace: Fraction;
  /** Quatre fractions, une seule irréductible. */
  quatuor: Fraction[];
  irreductible: Fraction;
};

export function genererExercice(): Exercice {
  const simple = fractionAmplifiee(6).fraction;

  // Un facteur composé (6, 8, 9, 12) : l'élève qui simplifie par 2 devra recommencer.
  const reduiteCoriace = fractionPropre(true, [3, 4, 5, 7]);
  const gros = [6, 8, 9, 12][entier(0, 3)];
  const coriace = frac(reduiteCoriace.num * gros, reduiteCoriace.den * gros);

  const irreductible = fractionPropre(true, [5, 7, 8, 9]);
  const reductibles: Fraction[] = [];
  while (reductibles.length < 3) {
    const f = fractionAmplifiee(5).fraction;
    const deja = [irreductible, ...reductibles].some((g) => g.num === f.num && g.den === f.den);
    if (!estIrreductible(f) && !deja) reductibles.push(f);
  }

  return { simple, coriace, quatuor: melanger([irreductible, ...reductibles]), irreductible };
}

export const simpleReduite = (exo: Exercice) => simplifier(exo.simple);
export const coriaceReduite = (exo: Exercice) => simplifier(exo.coriace);

const INDICE = 'Ta fraction est bien égale à celle de départ, mais elle peut encore être simplifiée.';

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'simple',
    libelle: (
      <>
        Rends la fraction <MathTex tex={texF(exo.simple)} /> irréductible.
      </>
    ),
    verifier: verifierFractionExacte(simpleReduite(exo), INDICE),
    placeholder: 'Ex : 3/4',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'expression',
    id: 'coriace',
    libelle: (
      <>
        Même travail avec <MathTex tex={texF(exo.coriace)} />.
      </>
    ),
    verifier: verifierFractionExacte(coriaceReduite(exo), INDICE),
    placeholder: 'Ex : 3/4',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'nombre',
    id: 'pgcd',
    libelle: (
      <>
        Par quel nombre, le plus grand possible, peut-on diviser à la fois {exo.coriace.num} et{' '}
        {exo.coriace.den} ?
      </>
    ),
    attendu: pgcd(exo.coriace.num, exo.coriace.den),
    placeholder: 'Ex : 6',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'irreductible',
    libelle: <>Laquelle de ces fractions est déjà irréductible ?</>,
    attendu: `${exo.irreductible.num}/${exo.irreductible.den}`,
    enLigne: true,
    options: exo.quatuor.map((f) => ({ valeur: `${f.num}/${f.den}`, contenu: <MathTex tex={texF(f)} /> })),
  },
];

/* ===== Affichage ===== */

export default function SimplifierUneFraction() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const rSimple = simpleReduite(exo);
  const gSimple = pgcd(exo.simple.num, exo.simple.den);
  const rCoriace = coriaceReduite(exo);
  const gCoriace = pgcd(exo.coriace.num, exo.coriace.den);
  // Le chemin en deux temps, quand on ne voit pas le PGCD du premier coup.
  const petitPas = gCoriace % 2 === 0 ? 2 : 3;
  const intermediaire = frac(exo.coriace.num / petitPas, exo.coriace.den / petitPas);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Simplifier une fraction, c'est l'écrire avec des nombres plus petits sans changer sa valeur : on divise
          le numérateur et le dénominateur par un <strong>même</strong> nombre. On s'arrête quand plus aucun
          nombre (sauf 1) ne divise les deux : la fraction est alors <strong>irréductible</strong>.
        </p>
        <div className="exercice-formule">
          <MathTex tex={'\\dfrac{18}{24} = \\dfrac{18 \\div 6}{24 \\div 6} = \\dfrac{3}{4}'} />
        </div>
        <p>
          Les critères de divisibilité aident beaucoup : si les deux nombres sont pairs, on peut diviser par 2 ;
          s'ils se terminent par 0 ou 5, par 5 ; si leurs sommes de chiffres sont dans la table de 3, par 3.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            <MathTex tex={`${texF(exo.simple)} = ${texF(rSimple)}`} /> et{' '}
            <MathTex tex={`${texF(exo.coriace)} = ${texF(rCoriace)}`} />.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La première fraction.</strong> {exo.simple.num} et {exo.simple.den} se divisent tous les
              deux par {gSimple}.
              <div className="exercice-formule">
                <MathTex
                  tex={`${texF(exo.simple)} = \\dfrac{${exo.simple.num} \\div ${gSimple}}{${exo.simple.den} \\div ${gSimple}} = ${texF(rSimple)}`}
                />
              </div>
              Plus rien ne divise {rSimple.num} et {rSimple.den} à la fois : c'est terminé.
            </li>
            <li>
              <strong>La seconde fraction, en une fois.</strong> Le plus grand diviseur commun de{' '}
              {exo.coriace.num} et {exo.coriace.den} est <strong>{gCoriace}</strong> :
              <div className="exercice-formule">
                <MathTex
                  tex={`${texF(exo.coriace)} = \\dfrac{${exo.coriace.num} \\div ${gCoriace}}{${exo.coriace.den} \\div ${gCoriace}} = ${texF(rCoriace)}`}
                />
              </div>
            </li>
            <li>
              <strong>Ou en plusieurs fois.</strong> Rien n'oblige à voir le plus grand diviseur du premier coup.
              En divisant d'abord par {petitPas} :{' '}
              <MathTex tex={`${texF(exo.coriace)} = ${texF(intermediaire)}`} />, puis en recommençant, on arrive
              au même résultat <MathTex tex={texF(rCoriace)} />. C'est plus long, mais tout aussi juste.
            </li>
            <li>
              <strong>Reconnaître une fraction irréductible.</strong>{' '}
              <MathTex tex={texF(exo.irreductible)} /> l'est : aucun nombre autre que 1 ne divise à la fois{' '}
              {exo.irreductible.num} et {exo.irreductible.den}. Les trois autres se simplifiaient encore —
              regarde leurs chiffres, elles ont toutes un diviseur commun visible.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              On divise <strong>en haut et en bas par le même nombre</strong>. Diviser seulement le numérateur
              change la valeur de la fraction.
            </li>
            <li>
              Après chaque simplification, demande-toi si tu peux recommencer. Tant que les deux nombres sont
              pairs, par exemple, ce n'est pas fini.
            </li>
            <li>
              Une fraction irréductible n'est pas forcément « petite » :{' '}
              <MathTex tex={texF(exo.irreductible)} /> ne se simplifie pas, bien que ses nombres ne soient pas
              minuscules.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
