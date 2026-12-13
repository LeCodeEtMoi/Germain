import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, entier, melanger, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, valeur, type Decimal } from './_commun.ts';

/**
 * Exercice : lire des abscisses sur une demi-droite graduée.
 *
 *   L'axe va de `debut` à `debut + 2`, partagé en dixièmes. Trois points y sont
 *   placés à des dixièmes distincts.
 *
 *   Q1, Q2 : lire l'abscisse de deux points.
 *   Q3 : reconnaître le point dont l'abscisse est donnée.
 *
 *   Le dessin est un SVG : il suit la couleur du texte (currentColor) et la
 *   couleur d'accent du thème, donc il reste lisible en thème clair comme sombre.
 */

/* ===== Logique ===== */

const LETTRES = ['A', 'B', 'C'];

export type Point = { nom: string; dixiemes: number };
export type Exercice = { debut: number; points: Point[]; cible: number };

export function genererExercice(): Exercice {
  const debut = entier(0, 7);
  // Trois positions distinctes, jamais sur une graduation entière (plus intéressant à lire).
  const positions: number[] = [];
  while (positions.length < 3) {
    const p = entier(1, 19);
    if (p % 10 !== 0 && !positions.includes(p)) positions.push(p);
  }
  positions.sort((a, b) => a - b);
  const points = positions.map((dixiemes, i) => ({ nom: LETTRES[i], dixiemes }));
  return { debut, points, cible: entier(0, 2) };
}

export const abscisse = (exo: Exercice, p: Point): Decimal => dec(exo.debut * 10 + p.dixiemes, 1);

export const questions = (exo: Exercice): Question[] => {
  const [a, b] = exo.points;
  const cible = exo.points[exo.cible];
  return [
    {
      type: 'nombre',
      id: 'a',
      libelle: <>Quelle est l'abscisse du point <strong>{a.nom}</strong> ?</>,
      attendu: valeur(abscisse(exo, a)),
      placeholder: 'Ex : 2,4',
      aide: 'Un nombre avec un chiffre après la virgule.',
    },
    {
      type: 'nombre',
      id: 'b',
      libelle: <>Quelle est l'abscisse du point <strong>{b.nom}</strong> ?</>,
      attendu: valeur(abscisse(exo, b)),
      placeholder: 'Ex : 2,7',
      aide: 'Un nombre avec un chiffre après la virgule.',
    },
    {
      type: 'choix',
      id: 'cible',
      libelle: (
        <>
          Quel point a pour abscisse <strong>{ecrire(abscisse(exo, cible))}</strong> ?
        </>
      ),
      attendu: cible.nom,
      enLigne: true,
      options: melanger(exo.points).map((p) => ({ valeur: p.nom, contenu: <>{p.nom}</> })),
    },
  ];
};

/* ===== Affichage ===== */

/** La demi-droite graduée, dessinée en SVG. */
function Graduation({ exo }: { exo: Exercice }) {
  const gauche = 40;
  const droite = 560;
  const y = 70;
  const pas = (droite - gauche) / 20; // 20 dixièmes affichés
  const x = (dixiemes: number) => gauche + dixiemes * pas;

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox="0 0 600 120"
        width="100%"
        style={{ maxWidth: '38rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Demi-droite graduée de ${exo.debut} à ${exo.debut + 2}, partagée en dixièmes. ${exo.points
          .map((p) => `Le point ${p.nom} est à ${ecrire(abscisse(exo, p))}`)
          .join('. ')}.`}
      >
        {/* L'axe, avec sa flèche */}
        <line x1={gauche - 20} y1={y} x2={droite + 22} y2={y} stroke="currentColor" strokeWidth="2" />
        <polygon points={`${droite + 30},${y} ${droite + 18},${y - 5} ${droite + 18},${y + 5}`} fill="currentColor" />

        {/* Graduations : grandes aux entiers, petites aux dixièmes */}
        {Array.from({ length: 21 }, (_, i) => {
          const entiere = i % 10 === 0;
          return (
            <g key={i}>
              <line
                x1={x(i)}
                y1={y - (entiere ? 10 : 5)}
                x2={x(i)}
                y2={y + (entiere ? 10 : 5)}
                stroke="currentColor"
                strokeWidth={entiere ? 2 : 1}
              />
              {entiere && (
                <text x={x(i)} y={y + 30} textAnchor="middle" fontSize="16" fill="currentColor">
                  {exo.debut + i / 10}
                </text>
              )}
            </g>
          );
        })}

        {/* Les points */}
        {exo.points.map((p) => (
          <g key={p.nom}>
            <circle cx={x(p.dixiemes)} cy={y} r="5" fill="var(--violet)" />
            <text
              x={x(p.dixiemes)}
              y={y - 18}
              textAnchor="middle"
              fontSize="18"
              fontWeight="700"
              fill="var(--violet)"
            >
              {p.nom}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function DemiDroiteGraduee() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const [a, b, c] = exo.points;
  const pas = 'un dixième, soit 0,1';

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Sur une demi-droite graduée, chaque point est repéré par un nombre appelé son <strong>abscisse</strong>.
          Ici, l'intervalle entre deux grandes graduations est partagé en 10 parts égales : chaque petit trait vaut
          donc {pas}.
        </p>
        <Graduation exo={exo} />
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
            {a.nom} a pour abscisse {ecrire(abscisse(exo, a))}, {b.nom} pour abscisse {ecrire(abscisse(exo, b))} et{' '}
            {c.nom} pour abscisse {ecrire(abscisse(exo, c))}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Lire le pas.</strong> Entre {exo.debut} et {exo.debut + 1}, il y a 10 petits intervalles.
              Chacun vaut donc 1 ÷ 10 = <strong>0,1</strong>. C'est la première chose à déterminer sur toute
              graduation.
            </li>
            {exo.points.map((p) => {
              const entiere = exo.debut + Math.floor(p.dixiemes / 10);
              const reste = p.dixiemes % 10;
              return (
                <li key={p.nom}>
                  <strong>Le point {p.nom}.</strong> Il se situe après la graduation {entiere}, et il faut compter{' '}
                  {reste} petit{reste > 1 ? 's' : ''} trait{reste > 1 ? 's' : ''} de plus. Son abscisse est donc{' '}
                  {entiere} + {reste} × 0,1 = <strong>{ecrire(abscisse(exo, p))}</strong>.
                </li>
              );
            })}
            <li>
              <strong>Pour s'y retrouver.</strong> On part toujours de la graduation entière située{' '}
              <em>à gauche</em> du point, puis on compte les petits traits vers la droite. Compter depuis la droite
              fait presque toujours perdre un trait.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Commence par calculer la valeur d'un petit intervalle : divise l'écart entre deux grandes graduations
              par le nombre de parts.
            </li>
            <li>
              Un point placé entre {exo.debut} et {exo.debut + 1} a forcément une abscisse qui commence par{' '}
              {exo.debut}, suivie d'une virgule.
            </li>
            <li>
              Les graduations ne sont pas toujours des dixièmes : sur d'autres axes, un trait peut valoir 0,5 ou
              0,25. Vérifie à chaque fois.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
