import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, frac, simplifier, texF, verifierFractionValeur, type Fraction } from './_commun.ts';

/**
 * Exercice : repérer une fraction sur une demi-droite graduée.
 *
 *   Le dénominateur se lit sur la graduation : c'est le nombre de parts
 *   entre deux entiers consécutifs. Le numérateur se compte à partir de zéro,
 *   en traversant les unités sans recommencer à zéro — l'erreur fréquente.
 */

/* ===== Logique ===== */

type Point = { nom: string; parts: number };

export type Exercice = {
  /** Nombre de parts dans une unité. */
  den: number;
  /** Nombre d'unités représentées. */
  unites: number;
  points: Point[];
};

export function genererExercice(): Exercice {
  const den = choisir([3, 4, 5, 6, 8]);
  const unites = den >= 6 ? 2 : choisir([2, 3]);
  const total = den * unites;

  // A dans la première unité, B au-delà de 1, C simplifiable si possible.
  const positions = new Set<number>();
  const a = entier(1, den - 1);
  positions.add(a);

  let b = entier(den + 1, total - 1);
  while (positions.has(b) || b % den === 0) b = entier(den + 1, total - 1);
  positions.add(b);

  const simplifiables = Array.from({ length: total - 1 }, (_, i) => i + 1).filter(
    (p) => !positions.has(p) && p % den !== 0 && simplifier(frac(p, den)).den !== den
  );
  const c = simplifiables.length
    ? choisir(simplifiables)
    : (() => {
        let x = entier(1, total - 1);
        while (positions.has(x) || x % den === 0) x = entier(1, total - 1);
        return x;
      })();

  return {
    den,
    unites,
    points: [
      { nom: 'A', parts: a },
      { nom: 'B', parts: b },
      { nom: 'C', parts: c },
    ],
  };
}

export const abscisse = (exo: Exercice, p: Point): Fraction => frac(p.parts, exo.den);
export const pointC = (exo: Exercice) => exo.points[2];

export const questions = (exo: Exercice): Question[] => {
  const [A, B, C] = exo.points;
  const cible = simplifier(abscisse(exo, C));
  return [
    {
      type: 'expression',
      id: 'A',
      libelle: <>Quelle est l'abscisse du point A ?</>,
      verifier: verifierFractionValeur(abscisse(exo, A)),
      placeholder: 'Ex : 2/5',
      aide: 'Une fraction, avec une barre.',
    },
    {
      type: 'expression',
      id: 'B',
      libelle: <>Quelle est l'abscisse du point B ?</>,
      verifier: verifierFractionValeur(abscisse(exo, B)),
      placeholder: 'Ex : 7/5',
      aide: 'Une fraction, avec une barre.',
    },
    {
      type: 'nombre',
      id: 'parts',
      libelle: <>En combien de parts égales chaque unité est-elle partagée ?</>,
      attendu: exo.den,
      placeholder: 'Ex : 5',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'quelPoint',
      libelle: (
        <>
          Quel point a pour abscisse <MathTex tex={texF(cible)} /> ?
        </>
      ),
      attendu: C.nom,
      enLigne: true,
      options: melanger(exo.points.map((p) => ({ valeur: p.nom, contenu: <>{p.nom}</> }))),
    },
  ];
};

/* ===== Affichage ===== */

function Graduation({ exo }: { exo: Exercice }) {
  const gauche = 40;
  const droite = 540;
  const y = 72;
  const total = exo.den * exo.unites;
  const pas = (droite - gauche) / total;
  const x = (parts: number) => gauche + parts * pas;

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox="0 0 600 130"
        width="100%"
        style={{ maxWidth: '38rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Demi-droite graduée de 0 à ${exo.unites}, chaque unité partagée en ${exo.den} parts égales. ${exo.points
          .map((p) => `Le point ${p.nom} est à ${p.parts} parts de zéro`)
          .join('. ')}.`}
      >
        <line x1={gauche - 20} y1={y} x2={droite + 22} y2={y} stroke="currentColor" strokeWidth="2" />
        <polygon points={`${droite + 30},${y} ${droite + 18},${y - 5} ${droite + 18},${y + 5}`} fill="currentColor" />

        {Array.from({ length: total + 1 }, (_, i) => {
          const entiere = i % exo.den === 0;
          return (
            <g key={i}>
              <line
                x1={x(i)}
                y1={y - (entiere ? 11 : 6)}
                x2={x(i)}
                y2={y + (entiere ? 11 : 6)}
                stroke="currentColor"
                strokeWidth={entiere ? 2 : 1}
              />
              {entiere && (
                <text x={x(i)} y={y + 32} textAnchor="middle" fontSize="16" fill="currentColor">
                  {i / exo.den}
                </text>
              )}
            </g>
          );
        })}

        {exo.points.map((p) => (
          <g key={p.nom}>
            <circle cx={x(p.parts)} cy={y} r="5" fill="var(--violet)" />
            <text x={x(p.parts)} y={y - 20} textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--violet)">
              {p.nom}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function FractionSurLaDemiDroite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const [A, B, C] = exo.points;
  const aA = abscisse(exo, A);
  const aB = abscisse(exo, B);
  const aC = abscisse(exo, C);
  const cReduite = simplifier(aC);
  const unitesDepassees = Math.floor(B.parts / exo.den);
  const resteB = B.parts - unitesDepassees * exo.den;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Sur une demi-droite graduée, une fraction se lit directement. Le{' '}
          <strong>dénominateur</strong> est le nombre de parts qui séparent deux entiers consécutifs. Le{' '}
          <strong>numérateur</strong> est le nombre de ces parts qu'il faut parcourir depuis 0 pour atteindre le
          point.
        </p>
      </Enonce>
      <Graduation exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            A est à {aA.num}/{aA.den}, B à {aB.num}/{aB.den}, et C est bien le point d'abscisse {cReduite.num}/
            {cReduite.den}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Lire le dénominateur.</strong> Entre 0 et 1, on compte{' '}
              <strong>{exo.den}</strong> intervalles : chaque petite part vaut donc{' '}
              <MathTex tex={`\\dfrac{1}{${exo.den}}`} />. C'est le dénominateur de toutes les abscisses de cette
              droite.
            </li>
            <li>
              <strong>Le point A.</strong> Il se trouve après {A.parts} part{A.parts > 1 ? 's' : ''} à partir de
              zéro, donc son abscisse est <MathTex tex={texF(aA)} />.
            </li>
            <li>
              <strong>Le point B.</strong> Il est situé au-delà de {unitesDepassees}, et c'est là qu'on se
              trompe : on ne recommence pas à compter à zéro après chaque entier. Il faut{' '}
              {unitesDepassees} unité{unitesDepassees > 1 ? 's' : ''} entière{unitesDepassees > 1 ? 's' : ''},
              soit {unitesDepassees * exo.den} parts, plus {resteB} part{resteB > 1 ? 's' : ''} :{' '}
              {unitesDepassees * exo.den} + {resteB} = {B.parts} parts en tout, donc{' '}
              <MathTex tex={texF(aB)} />.
            </li>
            <li>
              <strong>Le point C.</strong> Son abscisse se lit <MathTex tex={texF(aC)} /> sur la graduation.
              {cReduite.den !== aC.den ? (
                <>
                  {' '}
                  En simplifiant, <MathTex tex={`${texF(aC)} = ${texF(cReduite)}`} /> : c'est le même point, la
                  même abscisse, seulement écrite autrement.
                </>
              ) : (
                <> Cette fraction est déjà irréductible.</>
              )}
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Compte les <strong>intervalles</strong>, pas les traits. Entre 0 et 1 il y a {exo.den} intervalles
              mais {exo.den + 1} traits : compter les traits donne un dénominateur faux.
            </li>
            <li>
              Au-delà de 1, continue de compter les parts depuis zéro. Un point situé juste après 1 n'a pas pour
              abscisse <MathTex tex={`\\dfrac{1}{${exo.den}}`} /> mais{' '}
              <MathTex tex={`\\dfrac{${exo.den + 1}}{${exo.den}}`} />.
            </li>
            <li>
              Un même point peut porter plusieurs écritures. Cherche d'abord celle que la graduation donne, tu
              simplifieras ensuite si on te le demande.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
