import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, reduire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : multiplier mentalement par 0,5 — 0,1 — 0,25.
 *
 *   Ces trois facteurs sont des « raccourcis » : ×0,5 c'est prendre la moitié,
 *   ×0,1 c'est diviser par 10, ×0,25 c'est prendre le quart. Le but est de
 *   calculer de tête, sans poser l'opération.
 *
 *   La question à choix multiples sert à nommer le raccourci, pas seulement à
 *   l'appliquer.
 */

/* ===== Logique ===== */

const EQUIVALENCES = [
  { texte: '0,5', bonne: 'diviser par 2', fausses: ['multiplier par 2', 'diviser par 5', 'diviser par 10'] },
  { texte: '0,1', bonne: 'diviser par 10', fausses: ['diviser par 1', 'multiplier par 10', 'diviser par 100'] },
  { texte: '0,25', bonne: 'diviser par 4', fausses: ['diviser par 25', 'diviser par 2', 'multiplier par 4'] },
] as const;

export type Exercice = {
  /** Pair, pour que la moitié soit entière. */
  a: number;
  /** Un décimal, dont on prendra le dixième. */
  b: Decimal;
  /** Multiple de 4, pour que le quart soit entier. */
  c: number;
  equivalence: (typeof EQUIVALENCES)[number];
};

export function genererExercice(): Exercice {
  // Le décimal de la question sur ×0,1 : pas de zéro final, sinon l'écriture est trompeuse.
  const decimales = choisir([1, 2]);
  let chiffres = entier(10 ** decimales + 1, 99 * 10 ** decimales);
  while (chiffres % 10 === 0) chiffres = entier(10 ** decimales + 1, 99 * 10 ** decimales);

  return {
    a: 2 * entier(13, 139),
    b: dec(chiffres, decimales),
    c: 4 * entier(6, 60),
    equivalence: choisir(EQUIVALENCES),
  };
}

export const moitie = (exo: Exercice) => dec(exo.a / 2, 0);
export const dixieme = (exo: Exercice) => reduire(dec(exo.b.chiffres, exo.b.decimales + 1));
export const quart = (exo: Exercice) => dec(exo.c / 4, 0);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'demi',
    libelle: <>Calcule de tête <strong>{exo.a} × 0,5</strong>.</>,
    verifier: verifierDecimal(moitie(exo)),
    placeholder: 'Ex : 34',
    aide: 'Le résultat seul.',
  },
  {
    type: 'expression',
    id: 'dixieme',
    libelle: <>Calcule de tête <strong>{ecrire(exo.b)} × 0,1</strong>.</>,
    verifier: verifierDecimal(dixieme(exo)),
    placeholder: 'Ex : 3,4',
    aide: 'Le résultat seul.',
  },
  {
    type: 'expression',
    id: 'quart',
    libelle: <>Calcule de tête <strong>{exo.c} × 0,25</strong>.</>,
    verifier: verifierDecimal(quart(exo)),
    placeholder: 'Ex : 34',
    aide: 'Le résultat seul.',
  },
  {
    type: 'choix',
    id: 'equivalence',
    libelle: (
      <>
        Multiplier par <strong>{exo.equivalence.texte}</strong>, c'est la même chose que…
      </>
    ),
    attendu: exo.equivalence.bonne,
    options: melanger([exo.equivalence.bonne, ...exo.equivalence.fausses]).map((t) => ({
      valeur: t,
      contenu: <>{t}</>,
    })),
  },
];

/* ===== Affichage ===== */

export default function CalculMentalRaccourcis() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const m = moitie(exo);
  const d = dixieme(exo);
  const q = quart(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Certains nombres décimaux servent de raccourcis de calcul mental. Il n'y a rien à poser : il suffit de
          reconnaître la fraction cachée derrière le nombre.
        </p>
        <div className="exercice-formule">
          0,5 = la moitié · 0,1 = le dixième · 0,25 = le quart
        </div>
        <p>
          Ainsi 48 × 0,5 = 24 (la moitié de 48), 48 × 0,1 = 4,8 (le dixième) et 48 × 0,25 = 12 (le quart).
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
            La moitié de {exo.a} est {ecrire(m)}, le dixième de {ecrire(exo.b)} est {ecrire(d)}, et le quart de{' '}
            {exo.c} est {ecrire(q)}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Multiplier par 0,5.</strong> C'est prendre la moitié. La moitié de {exo.a}, c'est{' '}
              {exo.a} ÷ 2 = <strong>{ecrire(m)}</strong>.
            </li>
            <li>
              <strong>Multiplier par 0,1.</strong> C'est diviser par 10, donc décaler la virgule d'un rang vers la
              gauche : {ecrire(exo.b)} × 0,1 = <strong>{ecrire(d)}</strong>.
            </li>
            <li>
              <strong>Multiplier par 0,25.</strong> C'est prendre le quart, autrement dit la moitié de la moitié.
              La moitié de {exo.c} est {exo.c / 2}, et la moitié de {exo.c / 2} est{' '}
              <strong>{ecrire(q)}</strong>.
            </li>
            <li>
              <strong>Nommer le raccourci.</strong> Multiplier par {exo.equivalence.texte} revient à{' '}
              <strong>{exo.equivalence.bonne}</strong>, parce que {exo.equivalence.texte} est la fraction{' '}
              {exo.equivalence.texte === '0,5' ? 'un demi' : exo.equivalence.texte === '0,1' ? 'un dixième' : 'un quart'}{' '}
              écrite en décimal.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Multiplier par un nombre plus petit que 1 <strong>diminue</strong> toujours le résultat. Si ta
              réponse est plus grande que le nombre de départ, c'est que tu as divisé au lieu de multiplier (ou
              l'inverse).
            </li>
            <li>
              0,5 et 0,25 ne veulent pas dire « diviser par 5 » ni « diviser par 25 ». Ce sont les fractions{' '}
              <sup>1</sup>⁄<sub>2</sub> et <sup>1</sup>⁄<sub>4</sub>, donc des divisions par 2 et par 4.
            </li>
            <li>
              Pour ×0,25, enchaîne deux moitiés : c'est plus rapide et plus sûr qu'une division par 4 posée.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
