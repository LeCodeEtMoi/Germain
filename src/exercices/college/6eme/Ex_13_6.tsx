import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, multiplierDecimaux, reduire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : multiplier deux nombres décimaux.
 *
 *   La règle tient en une phrase : le nombre de décimales du produit est la
 *   SOMME des décimales des deux facteurs. On multiplie donc sans virgule,
 *   puis on la replace en comptant.
 *
 *   Q1 : un produit. Q2 : un second produit, de longueurs différentes.
 *   Q3 : retrouver le nombre de décimales sans poser l'opération.
 */

/* ===== Logique ===== */

export type Exercice = { a: Decimal; b: Decimal; c: Decimal; d: Decimal; e: Decimal; f: Decimal };

function tirer(decimales: number, maxEntier: number): Decimal {
  for (;;) {
    const chiffres = entier(10 ** decimales, maxEntier * 10 ** decimales);
    if (chiffres % 10 !== 0) return dec(chiffres, decimales);
  }
}

export function genererExercice(): Exercice {
  const [d1, d2] = choisir([[1, 1], [1, 2], [2, 1], [2, 2]]);
  const [d3, d4] = choisir([[1, 2], [2, 2], [1, 3], [2, 1]]);
  return {
    a: tirer(d1, 9),
    b: tirer(d2, 9),
    c: tirer(d3, 20),
    d: tirer(d4, 9),
    e: tirer(choisir([1, 2, 3]), 40),
    f: tirer(choisir([1, 2, 3]), 40),
  };
}

export const produit1 = (exo: Exercice) => reduire(multiplierDecimaux(exo.a, exo.b));
export const produit2 = (exo: Exercice) => reduire(multiplierDecimaux(exo.c, exo.d));
export const decimalesProduit = (exo: Exercice) => exo.e.decimales + exo.f.decimales;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'produit1',
    libelle: <>Calcule <strong>{ecrire(exo.a)} × {ecrire(exo.b)}</strong>.</>,
    verifier: verifierDecimal(produit1(exo)),
    placeholder: 'Ex : 8,96',
    aide: 'Le résultat, avec une virgule.',
  },
  {
    type: 'expression',
    id: 'produit2',
    libelle: <>Calcule <strong>{ecrire(exo.c)} × {ecrire(exo.d)}</strong>.</>,
    verifier: verifierDecimal(produit2(exo)),
    placeholder: 'Ex : 8,96',
    aide: 'Le résultat, avec une virgule.',
  },
  {
    type: 'choix',
    id: 'decimales',
    libelle: (
      <>
        Sans poser l'opération : combien de chiffres après la virgule aura le produit{' '}
        <strong>{ecrire(exo.e)} × {ecrire(exo.f)}</strong> au maximum ?
      </>
    ),
    attendu: String(decimalesProduit(exo)),
    enLigne: true,
    options: melanger(
      [...new Set([decimalesProduit(exo), exo.e.decimales, exo.f.decimales, Math.max(exo.e.decimales, exo.f.decimales), decimalesProduit(exo) + 1])]
        .slice(0, 4)
        .map((n) => ({ valeur: String(n), contenu: <>{n}</> }))
    ),
  },
];

/* ===== Affichage ===== */

export default function MultiplierDeuxDecimaux() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const p1 = multiplierDecimaux(exo.a, exo.b);
  const p2 = multiplierDecimaux(exo.c, exo.d);
  const r1 = reduire(p1);
  const r2 = reduire(p2);
  const n = decimalesProduit(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Pour multiplier deux nombres décimaux, on oublie les deux virgules et on multiplie comme avec des
          entiers. Puis on replace une seule virgule dans le résultat : il a autant de décimales que les{' '}
          <strong>deux facteurs réunis</strong>.
        </p>
        <div className="exercice-formule">
          1,2 × 0,45 : on calcule 12 × 45 = 540, puis 1 + 2 = 3 décimales → 0,540 soit 0,54
        </div>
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
            {ecrire(exo.a)} × {ecrire(exo.b)} = {ecrire(r1)}, {ecrire(exo.c)} × {ecrire(exo.d)} = {ecrire(r2)}, et
            le troisième produit aurait {n} décimales.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le premier produit.</strong> Sans les virgules : {exo.a.chiffres} × {exo.b.chiffres} ={' '}
              {exo.a.chiffres * exo.b.chiffres}. Les facteurs ont {exo.a.decimales} et {exo.b.decimales}{' '}
              décimales, soit {exo.a.decimales + exo.b.decimales} en tout. On place donc la virgule{' '}
              {exo.a.decimales + exo.b.decimales} rangs avant la fin : <strong>{ecrire(p1)}</strong>
              {ecrire(r1) !== ecrire(p1) ? `, que l'on écrit plus simplement ${ecrire(r1)}` : ''}.
            </li>
            <li>
              <strong>Le deuxième produit.</strong> {exo.c.chiffres} × {exo.d.chiffres} ={' '}
              {exo.c.chiffres * exo.d.chiffres}, puis {exo.c.decimales} + {exo.d.decimales} ={' '}
              {exo.c.decimales + exo.d.decimales} décimales → <strong>{ecrire(r2)}</strong>.
            </li>
            <li>
              <strong>Compter sans calculer.</strong> {ecrire(exo.e)} a {exo.e.decimales} décimale
              {exo.e.decimales > 1 ? 's' : ''} et {ecrire(exo.f)} en a {exo.f.decimales} : le produit en aura{' '}
              {exo.e.decimales} + {exo.f.decimales} = <strong>{n}</strong>. On dit « au maximum » car si le
              résultat se termine par des zéros, on peut les supprimer.
            </li>
            <li>
              <strong>Pourquoi cette règle.</strong> Multiplier par {ecrire(exo.a)}, c'est multiplier par{' '}
              {exo.a.chiffres} puis diviser par {10 ** exo.a.decimales}. En faisant pareil pour l'autre facteur, on
              divise au total par {10 ** (exo.a.decimales + exo.b.decimales)} : d'où les{' '}
              {exo.a.decimales + exo.b.decimales} décimales.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Les décimales s'<strong>ajoutent</strong>, elles ne se multiplient pas et on ne garde pas celle du
              plus long des deux facteurs.
            </li>
            <li>
              Si le produit sans virgule a moins de chiffres que de décimales à placer, on complète avec des zéros
              devant : 3 × 0,004 donne 12, puis 0,012.
            </li>
            <li>
              Attention : multiplier par un nombre plus petit que 1 <em>diminue</em> le résultat. 8 × 0,5 vaut 4,
              pas 16.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
