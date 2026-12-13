import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, valeur, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : fractions décimales et écriture décimale.
 *
 *   Une fraction décimale a pour dénominateur 10, 100 ou 1 000. Passer de l'une
 *   à l'autre revient à compter les zéros du dénominateur : ils donnent le
 *   nombre de chiffres après la virgule.
 *
 *   Q1 : une fraction inférieure à 1 vers l'écriture décimale.
 *   Q2 : une fraction supérieure à 1 vers l'écriture décimale.
 *   Q3 : l'écriture décimale vers la fraction, en donnant le numérateur.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Q1 : numérateur et nombre de zéros du dénominateur. */
  num1: number;
  zeros1: number;
  /** Q2 : une fraction plus grande que 1. */
  num2: number;
  zeros2: number;
  /** Q3 : le décimal à transformer, et le dénominateur imposé. */
  nombre: Decimal;
};

/** Un numérateur de 1 à 10^zeros − 1, jamais multiple de 10 (pas de zéro final à l'écriture). */
function numerateur(zeros: number): number {
  for (;;) {
    const n = entier(1, 10 ** zeros - 1);
    if (zeros === 1 || n % 10 !== 0) return n;
  }
}

export function genererExercice(): Exercice {
  const zeros1 = choisir([1, 2, 3]);
  const zeros2 = choisir([1, 2, 3]);
  const decimales = choisir([2, 3]);
  return {
    // Inférieure à 1 : le numérateur est plus petit que le dénominateur.
    // Il peut être très petit (7/100 = 0,07), c'est le cas qui piège le plus.
    num1: numerateur(zeros1),
    zeros1,
    // Supérieure à 1 : le numérateur dépasse le dénominateur.
    num2: entier(10 ** zeros2 + 1, 10 ** (zeros2 + 1) - 1),
    zeros2,
    nombre: dec(entier(10 ** decimales + 1, 10 ** (decimales + 1) - 1), decimales),
  };
}

export const valeurQ1 = (exo: Exercice): Decimal => dec(exo.num1, exo.zeros1);
export const valeurQ2 = (exo: Exercice): Decimal => dec(exo.num2, exo.zeros2);
/** Le numérateur attendu quand on impose le dénominateur 10^decimales. */
export const numerateurQ3 = (exo: Exercice): number => exo.nombre.chiffres;

const denom = (zeros: number) => 10 ** zeros;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'fraction1',
    libelle: (
      <>
        Écris <MathTex tex={`\\dfrac{${exo.num1}}{${denom(exo.zeros1)}}`} /> en écriture décimale.
      </>
    ),
    verifier: verifierDecimal(valeurQ1(exo)),
    placeholder: 'Ex : 0,37',
    aide: 'Un nombre décimal, avec une virgule.',
  },
  {
    type: 'expression',
    id: 'fraction2',
    libelle: (
      <>
        Même question avec <MathTex tex={`\\dfrac{${exo.num2}}{${denom(exo.zeros2)}}`} />.
      </>
    ),
    verifier: verifierDecimal(valeurQ2(exo)),
    placeholder: 'Ex : 2,34',
    aide: 'Un nombre décimal, avec une virgule.',
  },
  {
    type: 'nombre',
    id: 'numerateur',
    libelle: (
      <>
        On veut écrire <strong>{ecrire(exo.nombre)}</strong> sous la forme{' '}
        <MathTex tex={`\\dfrac{\\square}{${denom(exo.nombre.decimales)}}`} />. Quel nombre faut-il mettre à la
        place du carré ?
      </>
    ),
    attendu: numerateurQ3(exo),
    placeholder: 'Ex : 234',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

export default function FractionsDecimales() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const q1 = valeurQ1(exo);
  const q2 = valeurQ2(exo);
  const d2 = denom(exo.zeros2);
  const entiere2 = Math.floor(exo.num2 / d2);
  const reste2 = exo.num2 % d2;
  const dec3 = exo.nombre.decimales;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Une <strong>fraction décimale</strong> a pour dénominateur 10, 100, 1 000… Elle se transforme
          directement en écriture décimale, et réciproquement.
        </p>
        <div className="exercice-formule">
          <MathTex tex="\dfrac{7}{10} = 0{,}7 \qquad \dfrac{7}{100} = 0{,}07 \qquad \dfrac{253}{100} = 2{,}53" />
        </div>
        <p>
          La règle tient en une phrase : le nombre de <strong>zéros du dénominateur</strong> est le nombre de{' '}
          <strong>chiffres après la virgule</strong>.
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
            {exo.num1}/{denom(exo.zeros1)} = {ecrire(q1)}, {exo.num2}/{d2} = {ecrire(q2)}, et {ecrire(exo.nombre)}{' '}
            = {numerateurQ3(exo)}/{denom(dec3)}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La première fraction.</strong> Le dénominateur {denom(exo.zeros1)} a {exo.zeros1} zéro
              {exo.zeros1 > 1 ? 's' : ''}, il faut donc {exo.zeros1} chiffre{exo.zeros1 > 1 ? 's' : ''} après la
              virgule. Le numérateur {exo.num1} étant plus petit que {denom(exo.zeros1)}, le résultat est plus
              petit que 1 : on complète avec des zéros devant si besoin, d'où{' '}
              <strong>{ecrire(q1)}</strong>.
            </li>
            <li>
              <strong>La seconde fraction.</strong> Cette fois {exo.num2} est plus grand que {d2} : le résultat
              dépasse 1. On peut poser la division, ou décomposer :{' '}
              <MathTex
                tex={`\\dfrac{${exo.num2}}{${d2}} = \\dfrac{${entiere2 * d2}}{${d2}} + \\dfrac{${reste2}}{${d2}} = ${entiere2} + ${ecrire(dec(reste2, exo.zeros2)).replace(',', '{,}')}`}
              />
              , soit <strong>{ecrire(q2)}</strong>.
            </li>
            <li>
              <strong>Dans l'autre sens.</strong> {ecrire(exo.nombre)} a {dec3} chiffre{dec3 > 1 ? 's' : ''} après
              la virgule, donc le dénominateur est {denom(dec3)}. Pour le numérateur, on efface la virgule :{' '}
              {ecrire(exo.nombre)} donne <strong>{numerateurQ3(exo)}</strong>. On a bien{' '}
              <MathTex tex={`${ecrire(exo.nombre).replace(',', '{,}')} = \\dfrac{${numerateurQ3(exo)}}{${denom(dec3)}}`} />.
            </li>
            <li>
              <strong>Pour vérifier.</strong> Une fraction décimale, c'est une division par 10, 100 ou 1 000 : elle
              déplace la virgule vers la gauche d'autant de rangs qu'il y a de zéros. Un aller-retour sur le même
              nombre doit retomber sur le nombre de départ.
            </li>
          </>
        }
        conseils={
          <>
            <li>Compte les zéros du dénominateur : c'est exactement le nombre de chiffres après la virgule.</li>
            <li>
              Si le numérateur est plus petit que le dénominateur, le résultat est plus petit que 1 et commence par
              « 0, ». N'oublie pas les zéros intermédiaires : 7/100 vaut 0,07 et non 0,7.
            </li>
            <li>
              Pour passer du décimal à la fraction, efface simplement la virgule pour obtenir le numérateur, et
              compte les rangs effacés pour le dénominateur.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
