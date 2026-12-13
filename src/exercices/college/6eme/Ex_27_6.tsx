import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { MathTex, frac, partieEntiereF, texF, type Fraction } from './_commun.ts';

/**
 * Exercice : encadrer une fraction entre deux entiers consécutifs.
 *
 *   C'est une division euclidienne déguisée : le quotient donne l'entier
 *   inférieur, le reste donne ce qu'il faut rajouter. L'exercice fait le lien
 *   explicite entre les deux, parce que c'est exactement la même opération que
 *   celle du chapitre précédent.
 */

/* ===== Logique ===== */

export type Exercice = {
  f: Fraction;
  /** Une seconde fraction, dont on cherche l'entier le plus proche. */
  g: Fraction;
};

function tirer(): Fraction {
  for (;;) {
    const den = choisir([3, 4, 5, 6, 7, 8, 9]);
    const num = entier(den + 2, den * 6);
    if (num % den !== 0) return frac(num, den);
  }
}

export function genererExercice(): Exercice {
  const f = tirer();
  let g = tirer();
  // Un reste franchement d'un côté ou de l'autre : « le plus proche » doit avoir une réponse nette.
  while (2 * (g.num % g.den) === g.den || (g.num === f.num && g.den === f.den)) g = tirer();
  return { f, g };
}

export const entierInferieur = (exo: Exercice) => partieEntiereF(exo.f);
export const entierSuperieur = (exo: Exercice) => entierInferieur(exo) + 1;
export const resteNumerateur = (exo: Exercice) => exo.f.num - entierInferieur(exo) * exo.f.den;

export const plusProche = (exo: Exercice): number => {
  const bas = partieEntiereF(exo.g);
  const reste = exo.g.num - bas * exo.g.den;
  return 2 * reste < exo.g.den ? bas : bas + 1;
};

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'inferieur',
    libelle: (
      <>
        Quel est le plus grand entier inférieur à <MathTex tex={texF(exo.f)} /> ?
      </>
    ),
    attendu: entierInferieur(exo),
    placeholder: 'Ex : 3',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'superieur',
    libelle: (
      <>
        Quel est le plus petit entier supérieur à <MathTex tex={texF(exo.f)} /> ?
      </>
    ),
    attendu: entierSuperieur(exo),
    placeholder: 'Ex : 4',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'reste',
    libelle: (
      <>
        On écrit <MathTex tex={`${texF(exo.f)} = ${entierInferieur(exo)} + \\dfrac{\\square}{${exo.f.den}}`} />.
        Quel nombre remplace le carré ?
      </>
    ),
    attendu: resteNumerateur(exo),
    placeholder: 'Ex : 2',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'proche',
    libelle: (
      <>
        De quel entier la fraction <MathTex tex={texF(exo.g)} /> est-elle la plus proche ?
      </>
    ),
    attendu: plusProche(exo),
    placeholder: 'Ex : 5',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

export default function EncadrerUneFraction() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const bas = entierInferieur(exo);
  const haut = entierSuperieur(exo);
  const reste = resteNumerateur(exo);
  const basG = partieEntiereF(exo.g);
  const resteG = exo.g.num - basG * exo.g.den;
  const proche = plusProche(exo);
  const moitie = exo.g.den / 2;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Encadrer une fraction entre deux entiers consécutifs, c'est répondre à la question : combien de fois
          l'unité entière tient-elle dedans ? La réponse se lit dans la{' '}
          <strong>division euclidienne du numérateur par le dénominateur</strong> : le quotient donne l'entier du
          bas, et le reste ce qu'il faut ajouter.
        </p>
        <div className="exercice-formule">
          <MathTex tex={'\\dfrac{17}{5}'} /> : 17 = 5 × 3 + 2, donc 3 &lt; <MathTex tex={'\\dfrac{17}{5}'} /> &lt; 4
        </div>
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
            {bas} &lt; {exo.f.num}/{exo.f.den} &lt; {haut}, et {exo.g.num}/{exo.g.den} est plus proche de{' '}
            {proche}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La division euclidienne.</strong> On divise le numérateur par le dénominateur :{' '}
              {exo.f.num} = {exo.f.den} × {bas} + {reste}. Le quotient est {bas}, le reste est {reste}.
            </li>
            <li>
              <strong>L'encadrement.</strong> L'unité tient {bas} fois entières dans{' '}
              <MathTex tex={texF(exo.f)} />, et il reste un morceau plus petit qu'une unité. Donc
              <div className="exercice-formule">
                <MathTex tex={`${bas} < ${texF(exo.f)} < ${haut}`} />
              </div>
            </li>
            <li>
              <strong>L'écriture avec un entier et une fraction.</strong> Les {bas} unités entières valent{' '}
              {bas} × {exo.f.den} = {bas * exo.f.den} parts. Il en reste {exo.f.num} − {bas * exo.f.den} ={' '}
              <strong>{reste}</strong>, d'où{' '}
              <MathTex tex={`${texF(exo.f)} = ${bas} + \\dfrac{${reste}}{${exo.f.den}}`} />.
            </li>
            <li>
              <strong>L'entier le plus proche.</strong> Pour{' '}
              <MathTex tex={texF(exo.g)} />, la division donne {exo.g.num} = {exo.g.den} × {basG} + {resteG},
              donc <MathTex tex={`${basG} < ${texF(exo.g)} < ${basG + 1}`} />. Il faut maintenant comparer le
              reste {resteG} à la moitié du dénominateur, {moitie}
              {Number.isInteger(moitie) ? '' : ' (soit ' + exo.g.den + ' ÷ 2)'} :{' '}
              {resteG < moitie ? (
                <>
                  {resteG} est plus petit, la fraction est donc dans la première moitié de l'intervalle et le
                  plus proche est <strong>{proche}</strong>.
                </>
              ) : (
                <>
                  {resteG} est plus grand, la fraction est donc dans la seconde moitié de l'intervalle et le plus
                  proche est <strong>{proche}</strong>.
                </>
              )}
            </li>
          </>
        }
        conseils={
          <>
            <li>
              L'entier du bas est le <strong>quotient</strong> de la division euclidienne, jamais le reste. Pour{' '}
              <MathTex tex={texF(exo.f)} />, c'est {bas} et non {reste}.
            </li>
            <li>
              Les deux entiers sont toujours <strong>consécutifs</strong> : si tu trouves un écart de 2 ou plus
              entre eux, le quotient est faux.
            </li>
            <li>
              Contrôle ton encadrement en revenant aux fractions :{' '}
              <MathTex tex={`\\dfrac{${bas * exo.f.den}}{${exo.f.den}} < \\dfrac{${exo.f.num}}{${exo.f.den}} < \\dfrac{${haut * exo.f.den}}{${exo.f.den}}`} />
              . Les trois numérateurs doivent bien être rangés dans cet ordre.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
