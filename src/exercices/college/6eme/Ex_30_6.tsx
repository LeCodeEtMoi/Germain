import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, useTirage, type Question } from './_commun.ts';
import {
  MathTex,
  frac,
  fractionDeQuantite,
  fractionPropre,
  quantiteDivisible,
  simplifier,
  texF,
  verifierFractionValeur,
  type Fraction,
} from './_commun.ts';

/**
 * Exercice : un problème en plusieurs étapes avec des fractions.
 *
 *   La difficulté n'est pas le calcul mais la lecture : la seconde fraction
 *   porte sur le RESTE, pas sur le total de départ. C'est l'erreur que
 *   l'exercice cherche à faire apparaître, et que la correction nomme.
 */

/* ===== Logique ===== */

const HISTOIRES = [
  {
    lieu: 'La bibliothèque du collège',
    quoi: 'livres',
    pronom: "d'entre eux",
    etape1: 'ont été empruntés pendant la semaine',
    etape2: 'sont des bandes dessinées',
    aucun: "aucun livre n'a été compté deux fois",
  },
  {
    lieu: 'Le potager du collège',
    quoi: 'plants',
    pronom: "d'entre eux",
    etape1: 'ont déjà été repiqués',
    etape2: 'sont des plants de tomates',
    aucun: "aucun plant n'a été compté deux fois",
  },
  {
    lieu: "L'atelier théâtre",
    quoi: 'places',
    pronom: "d'entre elles",
    etape1: 'ont été réservées par les familles',
    etape2: 'se trouvent au premier rang',
    aucun: "aucune place n'a été comptée deux fois",
  },
];

export type Exercice = {
  total: number;
  f: Fraction;
  g: Fraction;
  histoire: (typeof HISTOIRES)[number];
};

export function genererExercice(): Exercice {
  const f = fractionPropre(true, [3, 4, 5, 6]);
  const g = fractionPropre(true, [2, 3, 4, 5]);

  // Le total doit être divisible par le dénominateur de f, et le reste
  // par celui de g : on travaille donc sur un multiple des deux.
  const pas = f.den * g.den;
  const total = quantiteDivisible(frac(1, pas), pas * 2, pas * 12);
  return { total, f, g, histoire: choisir(HISTOIRES) };
}

export const premiereEtape = (exo: Exercice) => fractionDeQuantite(exo.f, exo.total);
export const reste = (exo: Exercice) => exo.total - premiereEtape(exo);
export const secondeEtape = (exo: Exercice) => fractionDeQuantite(exo.g, reste(exo));
export const finRestante = (exo: Exercice) => reste(exo) - secondeEtape(exo);
export const fractionFinale = (exo: Exercice): Fraction => simplifier(frac(finRestante(exo), exo.total));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'etape1',
    libelle: (
      <>
        Combien de {exo.histoire.quoi} {exo.histoire.etape1} ?
      </>
    ),
    attendu: premiereEtape(exo),
    placeholder: 'Ex : 48',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'reste',
    libelle: <>Combien en reste-t-il alors ?</>,
    attendu: reste(exo),
    placeholder: 'Ex : 72',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'etape2',
    libelle: (
      <>
        Parmi <strong>ceux qui restent</strong>, les <MathTex tex={texF(exo.g)} /> {exo.histoire.etape2}.
        Combien cela fait-il ?
      </>
    ),
    attendu: secondeEtape(exo),
    placeholder: 'Ex : 24',
    aide: 'Un nombre entier.',
  },
  {
    type: 'expression',
    id: 'fractionFinale',
    libelle: (
      <>
        À la fin, {finRestante(exo)} {exo.histoire.quoi} ne sont dans aucun des deux cas. Quelle fraction du
        total de départ cela représente-t-il ?
      </>
    ),
    verifier: verifierFractionValeur(fractionFinale(exo)),
    placeholder: 'Ex : 2/5',
    aide: 'Une fraction du total de départ, avec une barre.',
  },
];

/* ===== Affichage ===== */

export default function ProblemeAvecFractions() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const e1 = premiereEtape(exo);
  const r = reste(exo);
  const e2 = secondeEtape(exo);
  const fin = finRestante(exo);
  const fFinale = fractionFinale(exo);
  const unePart = exo.total / exo.f.den;
  const unePartReste = r / exo.g.den;
  const piege = fractionDeQuantite(exo.g, exo.total);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          {exo.histoire.lieu} compte <strong>{exo.total} {exo.histoire.quoi}</strong> au total. Les{' '}
          <MathTex tex={texF(exo.f)} /> {exo.histoire.pronom} {exo.histoire.etape1}.
        </p>
        <p>
          Lis bien chaque question : la seconde fraction ne porte pas sur le total de départ, mais sur ce qui
          reste après la première étape.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Total au départ', `${exo.total} ${exo.histoire.quoi}`],
          ['Première fraction', <MathTex tex={texF(exo.f)} />],
          ['Seconde fraction (du reste)', <MathTex tex={texF(exo.g)} />],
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
            {e1}, puis {r} restants, dont {e2} dans le second cas : il en demeure {fin}, soit{' '}
            {fFinale.num}/{fFinale.den} du total.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Étape 1 — la fraction du total.</strong> On divise par le dénominateur, on multiplie par
              le numérateur : {exo.total} ÷ {exo.f.den} = {unePart}, puis {unePart} × {exo.f.num} ={' '}
              <strong>{e1}</strong>.
            </li>
            <li>
              <strong>Étape 2 — le reste.</strong> {exo.total} − {e1} = <strong>{r}</strong>. C'est ce nombre,
              et pas {exo.total}, qui sert pour la suite.
            </li>
            <li>
              <strong>Étape 3 — la fraction du reste.</strong> On recommence, mais sur {r} : {r} ÷{' '}
              {exo.g.den} = {unePartReste}, puis {unePartReste} × {exo.g.num} = <strong>{e2}</strong>.
              <br />
              L'erreur à éviter est d'appliquer <MathTex tex={texF(exo.g)} /> au total de départ, ce qui aurait
              donné {piege} : l'énoncé dit bien « parmi ceux qui restent ».
            </li>
            <li>
              <strong>Étape 4 — la fraction finale.</strong> Il demeure {r} − {e2} = {fin}{' '}
              {exo.histoire.quoi} sur les {exo.total} du départ, soit{' '}
              <MathTex tex={`\\dfrac{${fin}}{${exo.total}}`} />
              {fFinale.den !== exo.total ? (
                <>
                  , que l'on simplifie en <MathTex tex={texF(fFinale)} />.
                </>
              ) : (
                <>, fraction déjà irréductible.</>
              )}
            </li>
            <li>
              <strong>Le contrôle.</strong> {e1} + {e2} + {fin} = {exo.total}. Les trois groupes recomposent
              exactement le total : {exo.histoire.aucun}, et aucun n'a été oublié.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Repère toujours <strong>sur quoi porte</strong> la fraction. « Les deux tiers du reste » et « les
              deux tiers du total » ne donnent pas le même nombre.
            </li>
            <li>
              Avance une étape à la fois, en écrivant le nombre obtenu avant de passer à la suivante. Un problème
              en quatre questions se résout rarement en un seul calcul.
            </li>
            <li>
              Termine par la vérification : la somme des groupes doit redonner le total de départ. Si ce n'est
              pas le cas, une étape est fausse.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
