import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { DENOMINATEURS, MathTex, enMots, frac, texF, texteF, verifierFractionValeur, type Fraction } from './_commun.ts';

/**
 * Exercice : lire une fraction sur une figure.
 *
 *   Deux figures. La première, une unité partagée en parts égales, donne une
 *   fraction inférieure à 1. La seconde, deux unités accolées, donne une
 *   fraction supérieure à 1 : c'est le cas que les élèves de Sixième lisent
 *   mal, parce qu'ils comptent les parts coloriées sur le total des parts
 *   dessinées au lieu des parts d'UNE unité.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Première figure : n parts, k coloriées, k < n. */
  n: number;
  k: number;
  /** Seconde figure : deux unités de m parts, j parts coloriées avec j > m. */
  m: number;
  j: number;
};

export function genererExercice(): Exercice {
  const n = choisir(DENOMINATEURS);
  const m = choisir([3, 4, 5, 6, 8]);
  // j dépasse m d'au moins 1, sans atteindre la seconde unité entière.
  const j = entier(m + 1, 2 * m - 1);
  return { n, k: entier(1, n - 1), m, j };
}

export const fractionColoriee = (exo: Exercice): Fraction => frac(exo.k, exo.n);
export const fractionBlanche = (exo: Exercice): Fraction => frac(exo.n - exo.k, exo.n);
export const fractionDeuxUnites = (exo: Exercice): Fraction => frac(exo.j, exo.m);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'coloriee',
    libelle: <>Quelle fraction de la figure 1 est coloriée ?</>,
    verifier: verifierFractionValeur(fractionColoriee(exo)),
    placeholder: 'Ex : 3/4',
    aide: 'Une fraction, avec une barre : numérateur/dénominateur.',
  },
  {
    type: 'expression',
    id: 'blanche',
    libelle: <>Quelle fraction de la figure 1 n'est pas coloriée ?</>,
    verifier: verifierFractionValeur(fractionBlanche(exo)),
    placeholder: 'Ex : 1/4',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'expression',
    id: 'impropre',
    libelle: (
      <>
        Sur la figure 2, chaque rectangle vaut <strong>une unité</strong>. Quelle fraction d'unité est coloriée en
        tout ?
      </>
    ),
    verifier: verifierFractionValeur(fractionDeuxUnites(exo)),
    placeholder: 'Ex : 7/4',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'choix',
    id: 'compare',
    libelle: <>Cette fraction de la figure 2 est…</>,
    attendu: 'plus grande que 1',
    enLigne: true,
    options: [
      { valeur: 'plus petite que 1', contenu: <>plus petite que 1</> },
      { valeur: 'égale à 1', contenu: <>égale à 1</> },
      { valeur: 'plus grande que 1', contenu: <>plus grande que 1</> },
    ],
  },
];

/* ===== Affichage ===== */

/** Une bande rectangulaire partagée en `parts` morceaux, les `pleins` premiers coloriés. */
function Bande({ x, y, largeur, hauteur, parts, pleins }: { x: number; y: number; largeur: number; hauteur: number; parts: number; pleins: number }) {
  const pas = largeur / parts;
  return (
    <g>
      {Array.from({ length: parts }, (_, i) => (
        <rect
          key={i}
          x={x + i * pas}
          y={y}
          width={pas}
          height={hauteur}
          fill={i < pleins ? 'var(--violet)' : 'none'}
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ))}
      <rect x={x} y={y} width={largeur} height={hauteur} fill="none" stroke="currentColor" strokeWidth="2.5" />
    </g>
  );
}

function Figures({ exo }: { exo: Exercice }) {
  const L = 260;
  const H = 56;
  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox="0 0 600 232"
        width="100%"
        style={{ maxWidth: '36rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Figure 1 : un rectangle partagé en ${exo.n} parts égales, dont ${exo.k} sont coloriées. Figure 2 : deux rectangles identiques partagés chacun en ${exo.m} parts égales, et ${exo.j} parts sont coloriées en tout.`}
      >
        <text x="20" y="26" fontSize="16" fontWeight="700" fill="currentColor">
          Figure 1
        </text>
        <Bande x={20} y={36} largeur={L} hauteur={H} parts={exo.n} pleins={exo.k} />

        <text x="20" y="128" fontSize="16" fontWeight="700" fill="currentColor">
          Figure 2
        </text>
        <Bande x={20} y={138} largeur={L} hauteur={H} parts={exo.m} pleins={Math.min(exo.j, exo.m)} />
        <Bande x={20 + L + 18} y={138} largeur={L} hauteur={H} parts={exo.m} pleins={Math.max(0, exo.j - exo.m)} />
        <text x={20 + L / 2} y={138 + H + 20} textAnchor="middle" fontSize="14" fill="currentColor">
          1 unité
        </text>
        <text x={20 + L + 18 + L / 2} y={138 + H + 20} textAnchor="middle" fontSize="14" fill="currentColor">
          1 unité
        </text>
      </svg>
    </div>
  );
}

export default function LireUneFraction() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const coloriee = fractionColoriee(exo);
  const blanche = fractionBlanche(exo);
  const impropre = fractionDeuxUnites(exo);
  const motsColoriee = enMots(coloriee);
  const reste = exo.j - exo.m;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Partager une unité en parts égales, c'est fabriquer des fractions. Le{' '}
          <strong>dénominateur</strong> (en bas) dit en combien de parts l'unité a été coupée. Le{' '}
          <strong>numérateur</strong> (en haut) dit combien de ces parts on prend.
        </p>
        <div className="exercice-formule">
          <MathTex tex={'\\dfrac{\\text{parts prises}}{\\text{parts dans UNE unité}}'} />
        </div>
      </Enonce>
      <Figures exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            La figure 1 montre {texteF(coloriee)} de coloriée et {texteF(blanche)} de blanche, et la
            figure 2 montre {texteF(impropre)} d'unité.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La figure 1.</strong> L'unité est partagée en <strong>{exo.n}</strong> parts égales : le
              dénominateur est {exo.n}. On en a colorié <strong>{exo.k}</strong> : le numérateur est {exo.k}. La
              fraction coloriée est donc <MathTex tex={texF(coloriee)} />
              {motsColoriee ? `, que l'on lit « ${motsColoriee} »` : ''}.
            </li>
            <li>
              <strong>La partie blanche.</strong> Les deux parties recomposent l'unité entière, soit{' '}
              <MathTex tex={`\\dfrac{${exo.n}}{${exo.n}}`} />. Il reste donc {exo.n} − {exo.k} ={' '}
              {exo.n - exo.k} parts : <MathTex tex={texF(blanche)} />.
            </li>
            <li>
              <strong>La figure 2.</strong> Attention : le dénominateur compte les parts d'<em>une seule</em>{' '}
              unité, pas des deux rectangles réunis. Chaque unité est coupée en {exo.m} parts, donc le
              dénominateur reste <strong>{exo.m}</strong>. On a colorié {exo.m} parts dans le premier rectangle et{' '}
              {reste} dans le second, soit {exo.m} + {reste} = {exo.j} parts en tout :{' '}
              <MathTex tex={texF(impropre)} />.
            </li>
            <li>
              <strong>Comparer à 1.</strong> Une fraction vaut 1 quand son numérateur est égal à son
              dénominateur. Ici {exo.j} est plus grand que {exo.m}, donc{' '}
              <MathTex tex={texF(impropre)} /> est <strong>plus grande que 1</strong> — ce que la figure montre
              bien, puisque la première unité est entièrement coloriée.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Le dénominateur se lit sur <strong>une seule unité</strong>. Sur la figure 2, répondre{' '}
              <MathTex tex={`\\dfrac{${exo.j}}{${2 * exo.m}}`} /> est l'erreur classique : cela reviendrait à
              prendre les deux rectangles comme une seule unité.
            </li>
            <li>
              Vérifie que les parts sont bien <strong>égales</strong> avant de compter. Une figure coupée en
              morceaux inégaux ne donne pas de fraction.
            </li>
            <li>
              Partie coloriée et partie blanche s'additionnent toujours pour donner l'unité entière :{' '}
              <MathTex tex={`${texF(coloriee)} + ${texF(blanche)} = \\dfrac{${exo.n}}{${exo.n}} = 1`} />.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
