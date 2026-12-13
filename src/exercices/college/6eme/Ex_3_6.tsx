import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, valeur, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : décomposer et recomposer un nombre décimal.
 *
 *   Q1 : reconnaître la bonne décomposition parmi quatre.
 *   Q2 : recomposer à partir d'un énoncé en toutes lettres — le piège classique,
 *        « 3 unités et 7 centièmes » vaut 3,07 et non 3,7.
 *   Q3 : recomposer à partir d'une somme de fractions décimales.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Q1 : le nombre à décomposer, 3 décimales au plus. */
  nombre: Decimal;
  /** Q2 : unités et centièmes dictés en toutes lettres. */
  unites: number;
  centiemes: number;
  /** Q3 : la somme de fractions décimales. */
  entierQ3: number;
  dixiemesQ3: number;
  centiemesQ3: number;
};

export function genererExercice(): Exercice {
  return {
    nombre: dec(entier(1000, 9999), 2),
    unites: entier(2, 9),
    // Un seul chiffre, pour que « sept centièmes » s'écrive 0,07 et pas 0,7.
    centiemes: entier(1, 9),
    entierQ3: entier(2, 9),
    dixiemesQ3: entier(0, 9),
    centiemesQ3: entier(1, 9),
  };
}

export const reponseQ2 = (exo: Exercice): Decimal => dec(exo.unites * 100 + exo.centiemes, 2);
export const reponseQ3 = (exo: Exercice): Decimal =>
  dec(exo.entierQ3 * 100 + exo.dixiemesQ3 * 10 + exo.centiemesQ3, 2);

/** Les quatre décompositions proposées : une juste, trois fausses mais crédibles. */
export function propositions(exo: Exercice) {
  const n = exo.nombre;
  const e = Math.floor(n.chiffres / 100);
  const d = Math.floor(n.chiffres / 10) % 10;
  const c = n.chiffres % 10;
  return melanger([
    { valeur: 'juste', tex: `${e} + \\dfrac{${d}}{10} + \\dfrac{${c}}{100}` },
    { valeur: 'inverse', tex: `${e} + \\dfrac{${c}}{10} + \\dfrac{${d}}{100}` },
    { valeur: 'memeDenominateur', tex: `${e} + \\dfrac{${d}}{10} + \\dfrac{${c}}{10}` },
    { valeur: 'entierFaux', tex: `${e} + \\dfrac{${d}${c}}{10}` },
  ]);
}

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'choix',
    id: 'decomposition',
    libelle: (
      <>
        Quelle est la décomposition de <strong>{ecrire(exo.nombre)}</strong> ?
      </>
    ),
    attendu: 'juste',
    options: propositions(exo).map((p) => ({ valeur: p.valeur, contenu: <MathTex tex={p.tex} /> })),
  },
  {
    type: 'expression',
    id: 'lettres',
    libelle: (
      <>
        Écris en chiffres le nombre qui vaut <strong>{exo.unites} unités et {exo.centiemes} centièmes</strong>.
      </>
    ),
    verifier: verifierDecimal(reponseQ2(exo)),
    placeholder: 'Ex : 3,07',
    aide: 'Un nombre décimal, avec une virgule.',
  },
  {
    type: 'expression',
    id: 'fractions',
    libelle: (
      <>
        Calcule et donne le résultat en écriture décimale :{' '}
        <MathTex tex={`${exo.entierQ3} + \\dfrac{${exo.dixiemesQ3}}{10} + \\dfrac{${exo.centiemesQ3}}{100}`} />
      </>
    ),
    verifier: verifierDecimal(reponseQ3(exo)),
    placeholder: 'Ex : 3,07',
    aide: 'Un nombre décimal, avec une virgule.',
  },
];

/* ===== Affichage ===== */

export default function DecomposerDecimal() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = exo.nombre;
  const e = Math.floor(n.chiffres / 100);
  const d = Math.floor(n.chiffres / 10) % 10;
  const c = n.chiffres % 10;
  const q2 = reponseQ2(exo);
  const q3 = reponseQ3(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Décomposer un nombre décimal, c'est l'écrire comme une somme : la partie entière, puis les dixièmes, puis
          les centièmes. Par exemple :
        </p>
        <div className="exercice-formule">
          <MathTex tex="4{,}56 = 4 + \dfrac{5}{10} + \dfrac{6}{100}" />
        </div>
        <p>
          Chaque chiffre après la virgule a son dénominateur : 10 pour le premier, 100 pour le deuxième, 1 000 pour
          le troisième.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e2) => e2 + 1);
        }}
        succes={
          <p>
            {ecrire(n)} = {e} + {d}/10 + {c}/100, {exo.unites} unités et {exo.centiemes} centièmes font{' '}
            {ecrire(q2)}, et la somme vaut {ecrire(q3)}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La décomposition.</strong> Dans {ecrire(n)} : la partie entière est {e}, le chiffre des
              dixièmes est {d}, celui des centièmes est {c}. On écrit donc :
              <div className="exercice-formule">
                <MathTex tex={`${ecrire(n).replace(',', '{,}')} = ${e} + \\dfrac{${d}}{10} + \\dfrac{${c}}{100}`} />
              </div>
            </li>
            <li>
              <strong>{exo.unites} unités et {exo.centiemes} centièmes.</strong> Le mot « centièmes » indique le{' '}
              <em>deuxième</em> rang après la virgule. Il faut donc un 0 au rang des dixièmes pour pousser le{' '}
              {exo.centiemes} à sa place : <strong>{ecrire(q2)}</strong>. Écrire {exo.unites},{exo.centiemes}{' '}
              serait faux : cela se lirait {exo.unites} unités et {exo.centiemes} <em>dixièmes</em>, soit dix fois
              trop.
            </li>
            <li>
              <strong>La somme de fractions.</strong> {exo.dixiemesQ3}/10 s'écrit 0,{exo.dixiemesQ3} et{' '}
              {exo.centiemesQ3}/100 s'écrit 0,0{exo.centiemesQ3}. En les ajoutant à {exo.entierQ3}, chaque morceau
              se range à son rang : <strong>{ecrire(q3)}</strong>.
            </li>
            <li>
              <strong>Pour vérifier.</strong> On relit le résultat à l'envers : {ecrire(q3)} se lit{' '}
              {exo.entierQ3} unités, {exo.dixiemesQ3} dixième{exo.dixiemesQ3 > 1 ? 's' : ''} et {exo.centiemesQ3}{' '}
              centième{exo.centiemesQ3 > 1 ? 's' : ''}. On retrouve bien la somme de départ.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Compte les rangs après la virgule avant d'écrire : dixièmes, centièmes, millièmes. Un mot en « -ièmes
              » donne directement le dénominateur.
            </li>
            <li>
              N'oublie pas les zéros intermédiaires. Sans eux, les chiffres glissent d'un rang et le nombre est
              multiplié ou divisé par 10.
            </li>
            <li>
              Une fraction décimale comme {c}/100 ne se lit pas « {c} virgule 100 » : c'est 0,0{c}, c'est-à-dire {c}{' '}
              centièmes.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
