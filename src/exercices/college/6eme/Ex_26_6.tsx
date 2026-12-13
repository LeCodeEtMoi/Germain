import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, comparerF, frac, texF, type Fraction } from './_commun.ts';

/**
 * Exercice : comparer des fractions.
 *
 *   Trois comparaisons, dans l'ordre où elles s'apprennent en Sixième :
 *     - une fraction et 1, en regardant numérateur et dénominateur ;
 *     - deux fractions de même dénominateur : les parts ont la même taille ;
 *     - deux fractions de même numérateur : plus il y a de parts, plus elles
 *       sont petites — c'est la comparaison qui surprend les élèves.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Question 1 : à comparer avec 1. */
  seule: Fraction;
  /** Question 2 : même dénominateur. */
  memeDen: [Fraction, Fraction];
  /** Question 3 : même numérateur. */
  memeNum: [Fraction, Fraction];
  /** Question 4 : quatre fractions de même dénominateur. */
  quatuor: Fraction[];
  plusGrande: Fraction;
};

export function genererExercice(): Exercice {
  // Une fraction tantôt plus petite, tantôt égale, tantôt plus grande que 1.
  const den = choisir([3, 4, 5, 6, 7, 8, 9]);
  const cas = choisir(['petite', 'egale', 'grande'] as const);
  const seule =
    cas === 'petite' ? frac(entier(1, den - 1), den) : cas === 'egale' ? frac(den, den) : frac(entier(den + 1, den * 3), den);

  const d2 = choisir([5, 6, 7, 8, 9, 11]);
  let a = entier(1, d2 - 1);
  let b = entier(1, d2 - 1);
  while (b === a) b = entier(1, d2 - 1);

  // Même numérateur, deux dénominateurs nettement différents.
  // L'ordre est tiré au sort, sinon la bonne réponse serait toujours la même.
  const p = choisir([4, 5]);
  const n3 = entier(2, p - 1);
  const q = choisir([7, 8, 9, 11]);
  const memeNum: [Fraction, Fraction] = choisir([true, false])
    ? [frac(n3, p), frac(n3, q)]
    : [frac(n3, q), frac(n3, p)];

  const d4 = choisir([7, 9, 10, 11, 12]);
  const nums = new Set<number>();
  while (nums.size < 4) nums.add(entier(1, d4 - 1));
  const quatuor = [...nums].map((n) => frac(n, d4));
  const plusGrande = quatuor.reduce((m, f) => (comparerF(f, m) > 0 ? f : m));

  return {
    seule,
    memeDen: [frac(a, d2), frac(b, d2)],
    memeNum,
    quatuor: melanger(quatuor),
    plusGrande,
  };
}

export const positionSeule = (exo: Exercice): string => {
  const c = comparerF(exo.seule, frac(1, 1));
  return c < 0 ? 'plus petite que 1' : c === 0 ? 'égale à 1' : 'plus grande que 1';
};

export const signeMemeDen = (exo: Exercice): string =>
  comparerF(exo.memeDen[0], exo.memeDen[1]) < 0 ? '<' : '>';

export const signeMemeNum = (exo: Exercice): string =>
  comparerF(exo.memeNum[0], exo.memeNum[1]) < 0 ? '<' : '>';

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'choix',
    id: 'versUn',
    libelle: (
      <>
        La fraction <MathTex tex={texF(exo.seule)} /> est…
      </>
    ),
    attendu: positionSeule(exo),
    enLigne: true,
    options: [
      { valeur: 'plus petite que 1', contenu: <>plus petite que 1</> },
      { valeur: 'égale à 1', contenu: <>égale à 1</> },
      { valeur: 'plus grande que 1', contenu: <>plus grande que 1</> },
    ],
  },
  {
    type: 'choix',
    id: 'memeDen',
    libelle: (
      <>
        Quel signe place-t-on entre <MathTex tex={texF(exo.memeDen[0])} /> et{' '}
        <MathTex tex={texF(exo.memeDen[1])} /> ?
      </>
    ),
    attendu: signeMemeDen(exo),
    enLigne: true,
    options: [
      { valeur: '<', contenu: <MathTex tex={'<'} /> },
      { valeur: '>', contenu: <MathTex tex={'>'} /> },
    ],
  },
  {
    type: 'choix',
    id: 'memeNum',
    libelle: (
      <>
        Et entre <MathTex tex={texF(exo.memeNum[0])} /> et <MathTex tex={texF(exo.memeNum[1])} /> ?
      </>
    ),
    attendu: signeMemeNum(exo),
    enLigne: true,
    options: [
      { valeur: '<', contenu: <MathTex tex={'<'} /> },
      { valeur: '>', contenu: <MathTex tex={'>'} /> },
    ],
  },
  {
    type: 'choix',
    id: 'plusGrande',
    libelle: <>Parmi ces quatre fractions, laquelle est la plus grande ?</>,
    attendu: `${exo.plusGrande.num}/${exo.plusGrande.den}`,
    enLigne: true,
    options: exo.quatuor.map((f) => ({ valeur: `${f.num}/${f.den}`, contenu: <MathTex tex={texF(f)} /> })),
  },
];

/* ===== Affichage ===== */

export default function ComparerDesFractions() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const [f1, f2] = exo.memeDen;
  const [g1, g2] = exo.memeNum;
  const sDen = signeMemeDen(exo);
  const sNum = signeMemeNum(exo);
  const position = positionSeule(exo);
  const grandeDen = g1.den > g2.den ? g1 : g2;
  const petiteDen = g1.den > g2.den ? g2 : g1;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Comparer deux fractions, c'est dire laquelle représente la plus grande part. Trois situations se
          règlent sans calcul :
        </p>
        <div className="exercice-formule">
          numérateur &lt; dénominateur → la fraction est plus petite que 1
          <br />
          même dénominateur → la plus grande est celle qui a le plus grand numérateur
          <br />
          même numérateur → la plus grande est celle qui a le plus <em>petit</em> dénominateur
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
            <MathTex tex={texF(exo.seule)} /> est {position}, {f1.num}/{f1.den} {sDen} {f2.num}/{f2.den}, et{' '}
            {g1.num}/{g1.den} {sNum} {g2.num}/{g2.den}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Comparer à 1.</strong> Une fraction vaut exactement 1 quand son numérateur égale son
              dénominateur. Ici le numérateur est {exo.seule.num} et le dénominateur {exo.seule.den}, donc{' '}
              <MathTex tex={texF(exo.seule)} /> est <strong>{position}</strong>.
            </li>
            <li>
              <strong>Même dénominateur.</strong> Les parts ont la même taille — ce sont des{' '}
              <MathTex tex={`\\dfrac{1}{${f1.den}}`} /> dans les deux cas. Il suffit donc d'en compter le
              nombre : {f1.num} {sDen} {f2.num}, donc{' '}
              <MathTex tex={`${texF(f1)} ${sDen} ${texF(f2)}`} />.
            </li>
            <li>
              <strong>Même numérateur.</strong> Cette fois les parts n'ont pas la même taille. Plus on partage
              l'unité en morceaux, plus chaque morceau est petit : un {grandeDen.den}
              <sup>e</sup> est plus petit qu'un {petiteDen.den}
              <sup>e</sup>. Comme on prend le même nombre de parts ({g1.num}) de part et d'autre, c'est{' '}
              <MathTex tex={texF(petiteDen)} /> qui l'emporte :{' '}
              <MathTex tex={`${texF(g1)} ${sNum} ${texF(g2)}`} />.
            </li>
            <li>
              <strong>La plus grande des quatre.</strong> Toutes ont le dénominateur {exo.quatuor[0].den} : on
              compare donc seulement les numérateurs {exo.quatuor.map((f) => f.num).join(', ')}. Le plus grand
              est {exo.plusGrande.num}, donc la plus grande fraction est{' '}
              <MathTex tex={texF(exo.plusGrande)} />.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Pour un même numérateur, le sens de la comparaison s'<strong>inverse</strong> par rapport aux
              dénominateurs. Un gâteau partagé en {grandeDen.den} donne de plus petites parts que partagé en{' '}
              {petiteDen.den}.
            </li>
            <li>
              Si ni les numérateurs ni les dénominateurs ne coïncident, ramène les deux fractions au même
              dénominateur en les amplifiant : la comparaison redevient immédiate.
            </li>
            <li>
              Un repère utile : toute fraction dont le numérateur dépasse le dénominateur est plus grande que 1,
              donc plus grande que n'importe quelle fraction inférieure à 1.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
