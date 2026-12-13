import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { mod } from './_crypto.ts';

/**
 * Exercice : calculer un reste modulo n (les bases).
 *
 *   Convention : a mod n est le reste de la division euclidienne de a par n,
 *   c'est-à-dire l'unique r tel que a = n q + r avec 0 ≤ r < n.
 *
 *   Q1 : un entier positif plus grand que n.
 *   Q2 : un entier négatif — le piège classique, et le point où l'opérateur %
 *        de beaucoup de langages ne suit pas la convention mathématique.
 *   Q3 : un grand entier.
 *   Q4 : reconnaître un entier congru à un autre modulo n.
 */

/* ===== Logique ===== */

const MODULOS = [5, 7, 9, 10, 12, 24, 26, 60];

export type Exercice = {
  n: number;
  /** Q1 : positif. Q2 : négatif. Q3 : grand. */
  petit: number;
  negatif: number;
  grand: number;
  /** Q4 : l'entier de référence, le bon candidat et les leurres. */
  reference: number;
  congru: number;
  leurres: number[];
};

export function genererExercice(): Exercice {
  const n = choisir(MODULOS);
  // Un reste nul rendrait les questions trop particulières : on l'évite.
  const nonMultiple = (borneMin: number, borneMax: number) => {
    for (;;) {
      const k = entier(borneMin, borneMax);
      if (k % n !== 0) return k;
    }
  };

  const reference = entier(2, n - 1) + n * entier(1, 3);
  const congru = mod(reference, n) + n * entier(4, 9);
  const leurres: number[] = [];
  while (leurres.length < 3) {
    const candidat = congru + entier(1, n - 1) * choisir([-1, 1]);
    if (candidat > 0 && mod(candidat, n) !== mod(reference, n) && !leurres.includes(candidat)) {
      leurres.push(candidat);
    }
  }

  return {
    n,
    petit: nonMultiple(n + 1, 4 * n),
    negatif: -nonMultiple(1, 3 * n),
    grand: nonMultiple(500, 5000),
    reference,
    congru,
    leurres,
  };
}

export const questions = (exo: Exercice): Question[] => {
  const { n, petit, negatif, grand, reference, congru, leurres } = exo;
  const aide = `Le reste, entre 0 et ${n - 1}.`;
  return [
    {
      type: 'nombre',
      id: 'petit',
      libelle: <>Combien vaut <MathTex tex={`${petit} \\bmod ${n}`} /> ?</>,
      attendu: mod(petit, n),
      placeholder: 'Ex : 3',
      aide,
    },
    {
      type: 'nombre',
      id: 'negatif',
      libelle: <>Et <MathTex tex={`${negatif} \\bmod ${n}`} /> ?</>,
      attendu: mod(negatif, n),
      placeholder: 'Ex : 3',
      aide,
    },
    {
      type: 'nombre',
      id: 'grand',
      libelle: <>Et <MathTex tex={`${grand} \\bmod ${n}`} /> ?</>,
      attendu: mod(grand, n),
      placeholder: 'Ex : 3',
      aide,
    },
    {
      type: 'choix',
      id: 'congru',
      libelle: (
        <>
          Lequel de ces entiers est congru à <MathTex tex={String(reference)} /> modulo {n}, autrement dit a le
          même reste ?
        </>
      ),
      attendu: String(congru),
      enLigne: true,
      options: melanger([congru, ...leurres]).map((k) => ({
        valeur: String(k),
        contenu: <MathTex tex={String(k)} />,
      })),
    },
  ];
};

/* ===== Affichage ===== */

/** « a = n × q + r » avec le quotient de la division euclidienne (q = ⌊a/n⌋). */
function division(a: number, n: number) {
  const q = Math.floor(a / n);
  return { q, r: a - n * q };
}

export default function CalculerModulo() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { n, petit, negatif, grand, reference, congru } = exo;
  const dPetit = division(petit, n);
  const dNegatif = division(negatif, n);
  const dGrand = division(grand, n);
  const r = mod(reference, n);
  const ecart = congru - reference;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Calculer modulo <MathTex tex="n" />, c'est ne garder que le <strong>reste</strong> de la division
          euclidienne par <MathTex tex="n" /> : c'est l'unique entier <MathTex tex="r" /> tel que
        </p>
        <div className="exercice-formule">
          <MathTex tex={`a = ${n}\\,q + r \\quad \\text{avec} \\quad 0 \\leqslant r < ${n}`} />
        </div>
        <p>
          C'est le calcul d'une horloge : sur un cadran de {n} graduations, on revient à 0 tous les {n} crans. Deux
          entiers qui donnent le même reste sont dits <strong>congrus modulo {n}</strong>, et on note{' '}
          <MathTex tex={`a \\equiv b \\pmod{${n}}`} />.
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
            <MathTex tex={`${petit} \\equiv ${dPetit.r}`} />, <MathTex tex={`${negatif} \\equiv ${dNegatif.r}`} />,{' '}
            <MathTex tex={`${grand} \\equiv ${dGrand.r}`} /> et{' '}
            <MathTex tex={`${congru} \\equiv ${reference} \\pmod{${n}}`} />.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Un entier positif.</strong> On retire des paquets de {n} tant qu'on peut :{' '}
              <MathTex tex={`${petit} = ${n} \\times ${dPetit.q} + ${dPetit.r}`} />, donc{' '}
              <MathTex tex={`${petit} \\bmod ${n} = ${dPetit.r}`} />.
            </li>
            <li>
              <strong>Un entier négatif.</strong> Le reste doit rester entre 0 et {n - 1}, donc on{' '}
              <em>ajoute</em> des paquets de {n} jusqu'à retomber dans cet intervalle :{' '}
              {Array.from({ length: Math.min(-dNegatif.q, 3) }, (_, i) => `${negatif + i * n} + ${n} = ${negatif + (i + 1) * n}`).join(', puis ')}
              {-dNegatif.q > 3 ? '…' : ''}. On obtient <MathTex tex={`${dNegatif.r}`} />. Autrement dit{' '}
              <MathTex tex={`${negatif} = ${n} \\times (${dNegatif.q}) + ${dNegatif.r}`} /> : le quotient est
              négatif, mais le reste, lui, est bien positif.
            </li>
            <li>
              <strong>Un grand entier.</strong> On pose la division :{' '}
              <MathTex tex={`${grand} = ${n} \\times ${dGrand.q} + ${dGrand.r}`} />, d'où{' '}
              <MathTex tex={`${grand} \\bmod ${n} = ${dGrand.r}`} />. Sur une calculatrice :{' '}
              <MathTex tex={`${grand} \\div ${n} = ${(grand / n).toFixed(4).replace('.', '{,}')}`} />, on garde la
              partie entière {dGrand.q}, puis{' '}
              <MathTex tex={`${grand} - ${n} \\times ${dGrand.q} = ${dGrand.r}`} />.
            </li>
            <li>
              <strong>La congruence.</strong> <MathTex tex={`${reference} \\bmod ${n} = ${r}`} />. Deux entiers sont
              congrus modulo {n} exactement quand leur <em>différence</em> est un multiple de {n}. Ici{' '}
              <MathTex tex={`${congru} - ${reference} = ${ecart} = ${n} \\times ${ecart / n}`} />, donc{' '}
              <MathTex tex={`${congru} \\equiv ${reference} \\pmod{${n}}`} />.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Le reste n'est jamais négatif : si tu tombes sur un nombre négatif, ajoute {n} autant de fois que
              nécessaire.
            </li>
            <li>
              Plutôt que de soustraire {n} un à un, divise et garde la partie entière :{' '}
              <MathTex tex={`q = \\lfloor a / ${n} \\rfloor`} />, puis <MathTex tex={`r = a - ${n}\\,q`} />.
            </li>
            <li>
              Attention en programmation : l'opérateur <MathTex tex="\%" /> ne suit pas toujours cette convention.
              En JavaScript comme en C ou en Java, <code>{negatif} % {n}</code> renvoie {negatif % n}, alors que la
              réponse mathématique est {dNegatif.r}. En Python, <code>{negatif} % {n}</code> renvoie bien{' '}
              {dNegatif.r}. Dans les langages du premier groupe, on écrit <code>((a % n) + n) % n</code>.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
