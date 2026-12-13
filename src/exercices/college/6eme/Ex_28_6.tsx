import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, frac, simplifier, texF, verifierFractionValeur, type Fraction } from './_commun.ts';

/**
 * Exercice : additionner et soustraire des fractions de même dénominateur.
 *
 *   Seule la somme des numérateurs change : le dénominateur dit la taille des
 *   parts, et additionner des parts de même taille ne la modifie pas.
 *   L'erreur visée est d'additionner aussi les dénominateurs.
 */

/* ===== Logique ===== */

export type Exercice = {
  den: number;
  a: number;
  b: number;
  /** Pour la soustraction : c > d, même dénominateur. */
  denBis: number;
  c: number;
  d: number;
  /** Pour la complétion vers 1. */
  denTer: number;
  e: number;
};

export function genererExercice(): Exercice {
  const den = choisir([5, 6, 7, 8, 9, 11, 12]);
  const a = entier(1, den - 1);
  const b = entier(1, den - 1);

  const denBis = choisir([5, 6, 7, 8, 9, 10, 12]);
  const c = entier(3, denBis * 2);
  // d est tiré strictement en dessous de c : la différence est toujours positive.
  const d = entier(1, c - 1);

  const denTer = choisir([4, 5, 6, 7, 8, 9, 10]);
  return { den, a, b, denBis, c, d, denTer, e: entier(1, denTer - 1) };
}

export const somme = (exo: Exercice): Fraction => frac(exo.a + exo.b, exo.den);
export const difference = (exo: Exercice): Fraction => frac(exo.c - exo.d, exo.denBis);
export const complementVersUn = (exo: Exercice) => exo.denTer - exo.e;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'somme',
    libelle: (
      <>
        Calcule <MathTex tex={`\\dfrac{${exo.a}}{${exo.den}} + \\dfrac{${exo.b}}{${exo.den}}`} />.
      </>
    ),
    verifier: verifierFractionValeur(somme(exo)),
    placeholder: 'Ex : 5/7',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'expression',
    id: 'difference',
    libelle: (
      <>
        Calcule <MathTex tex={`\\dfrac{${exo.c}}{${exo.denBis}} - \\dfrac{${exo.d}}{${exo.denBis}}`} />.
      </>
    ),
    verifier: verifierFractionValeur(difference(exo)),
    placeholder: 'Ex : 4/9',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'nombre',
    id: 'versUn',
    libelle: (
      <>
        Complète pour obtenir 1 :{' '}
        <MathTex tex={`\\dfrac{${exo.e}}{${exo.denTer}} + \\dfrac{\\square}{${exo.denTer}} = 1`} />
      </>
    ),
    attendu: complementVersUn(exo),
    placeholder: 'Ex : 3',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'regle',
    libelle: <>Pour additionner deux fractions de même dénominateur, que fait-on ?</>,
    attendu: 'on additionne les numérateurs et on garde le dénominateur',
    options: melanger([
      'on additionne les numérateurs et on garde le dénominateur',
      'on additionne les numérateurs et les dénominateurs',
      'on garde les numérateurs et on additionne les dénominateurs',
      'on multiplie les numérateurs entre eux',
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
];

/* ===== Affichage ===== */

export default function AdditionnerDesFractions() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const s = somme(exo);
  const sReduite = simplifier(s);
  const diff = difference(exo);
  const diffReduite = simplifier(diff);
  const manquant = complementVersUn(exo);
  const fauxDenominateur = exo.den * 2;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Quand deux fractions ont le <strong>même dénominateur</strong>, leurs parts ont la même taille. Les
          additionner revient simplement à compter combien de parts on a en tout : on additionne les
          numérateurs, et le dénominateur ne bouge pas.
        </p>
        <div className="exercice-formule">
          <MathTex tex={'\\dfrac{2}{7} + \\dfrac{3}{7} = \\dfrac{2 + 3}{7} = \\dfrac{5}{7}'} />
        </div>
        <p>
          C'est exactement comme avec des unités : 2 septièmes plus 3 septièmes font 5 septièmes, de la même
          façon que 2 pommes plus 3 pommes font 5 pommes.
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
            {exo.a}/{exo.den} + {exo.b}/{exo.den} = {s.num}/{s.den}, {exo.c}/{exo.denBis} − {exo.d}/
            {exo.denBis} = {diff.num}/{diff.den}, et il manquait {manquant}/{exo.denTer} pour faire 1.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'addition.</strong> Les deux fractions ont le même dénominateur {exo.den}, donc on
              additionne seulement les numérateurs :
              <div className="exercice-formule">
                <MathTex
                  tex={`\\dfrac{${exo.a}}{${exo.den}} + \\dfrac{${exo.b}}{${exo.den}} = \\dfrac{${exo.a} + ${exo.b}}{${exo.den}} = \\dfrac{${s.num}}{${s.den}}`}
                />
              </div>
              {sReduite.den !== s.den ? (
                <>
                  On peut encore simplifier : <MathTex tex={`${texF(s)} = ${texF(sReduite)}`} />.
                </>
              ) : (
                <>Cette fraction est déjà irréductible.</>
              )}
            </li>
            <li>
              <strong>La soustraction.</strong> Même principe, avec une soustraction des numérateurs :{' '}
              {exo.c} − {exo.d} = {exo.c - exo.d}, donc{' '}
              <MathTex tex={`${texF(diff)}`} />
              {diffReduite.den !== diff.den ? (
                <>
                  , soit <MathTex tex={texF(diffReduite)} /> après simplification.
                </>
              ) : (
                <>.</>
              )}
            </li>
            <li>
              <strong>Compléter jusqu'à 1.</strong> L'unité s'écrit ici{' '}
              <MathTex tex={`\\dfrac{${exo.denTer}}{${exo.denTer}}`} />. Il faut donc que les numérateurs
              totalisent {exo.denTer} : {exo.denTer} − {exo.e} = <strong>{manquant}</strong>.
            </li>
            <li>
              <strong>Pourquoi le dénominateur ne change pas.</strong> Il indique la{' '}
              <em>taille</em> des parts, pas leur nombre. Additionner des parts n'en change pas la taille. Écrire{' '}
              <MathTex tex={`\\dfrac{${exo.a} + ${exo.b}}{${fauxDenominateur}}`} /> reviendrait à dire que les
              parts sont devenues deux fois plus petites en cours de route, ce qui n'a pas de sens.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              <strong>Jamais d'addition des dénominateurs.</strong> C'est l'erreur la plus répandue du chapitre
              et elle donne toujours un résultat trop petit.
            </li>
            <li>
              Si les dénominateurs diffèrent, commence par amplifier l'une des fractions pour les rendre égaux :
              l'addition n'est possible qu'après.
            </li>
            <li>
              Pense à regarder si le résultat se simplifie, et à le comparer à 1 : une somme de deux fractions
              inférieures à 1 peut parfaitement dépasser 1.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
