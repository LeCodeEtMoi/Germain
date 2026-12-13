import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { pointsDistincts, type Point } from './_commun.ts';

/**
 * Exercice : lire les coordonnées d'un point dans un repère.
 *
 *   La convention est toujours la même : l'abscisse d'abord, l'ordonnée
 *   ensuite. L'exercice la fait pratiquer dans les deux sens — lire un point
 *   donné, puis reconnaître le point d'un couple donné — pour que l'ordre ne
 *   soit pas seulement récité.
 */

/* ===== Logique ===== */

const NOMS = ['A', 'B', 'C', 'D'] as const;

export type Exercice = {
  points: Point[];
  largeur: number;
  hauteur: number;
  /** Le point dont on demande les coordonnées. */
  lu: string;
  /** Le point à reconnaître d'après son couple. */
  reconnu: string;
};

export function genererExercice(): Exercice {
  const largeur = 10;
  const hauteur = 8;
  const points = pointsDistincts(NOMS, largeur, hauteur);
  const [a, b] = melanger(points).slice(0, 2);
  return { points, largeur, hauteur, lu: a.nom, reconnu: b.nom };
}

const pointDe = (exo: Exercice, nom: string) => exo.points.find((p) => p.nom === nom)!;

export const abscisseLue = (exo: Exercice) => pointDe(exo, exo.lu).x;
export const ordonneeLue = (exo: Exercice) => pointDe(exo, exo.lu).y;

export const questions = (exo: Exercice): Question[] => {
  const cible = pointDe(exo, exo.reconnu);
  return [
    {
      type: 'nombre',
      id: 'abscisse',
      libelle: (
        <>
          Quelle est l'<strong>abscisse</strong> du point {exo.lu} ?
        </>
      ),
      attendu: abscisseLue(exo),
      placeholder: 'Ex : 4',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'ordonnee',
      libelle: (
        <>
          Quelle est son <strong>ordonnée</strong> ?
        </>
      ),
      attendu: ordonneeLue(exo),
      placeholder: 'Ex : 3',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'reconnu',
      libelle: (
        <>
          Quel point a pour coordonnées <strong>({cible.x} ; {cible.y})</strong> ?
        </>
      ),
      attendu: cible.nom,
      enLigne: true,
      options: melanger(exo.points.map((p) => ({ valeur: p.nom, contenu: <>{p.nom}</> }))),
    },
    {
      type: 'choix',
      id: 'ordre',
      libelle: <>Dans un couple de coordonnées, quel nombre s'écrit en premier ?</>,
      attendu: "l'abscisse, lue sur l'axe horizontal",
      options: melanger([
        "l'abscisse, lue sur l'axe horizontal",
        "l'ordonnée, lue sur l'axe vertical",
        'le plus petit des deux',
      ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

export function Repere({
  points,
  largeur,
  hauteur,
  legende,
}: {
  points: Point[];
  largeur: number;
  hauteur: number;
  legende: string;
}) {
  const marge = 42;
  const pas = 36;
  const largeurSvg = marge + largeur * pas + 24;
  const hauteurSvg = marge + hauteur * pas + 30;
  const X = (x: number) => marge + x * pas;
  const Y = (y: number) => hauteurSvg - 30 - y * pas;

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox={`0 0 ${largeurSvg} ${hauteurSvg}`}
        width="100%"
        style={{ maxWidth: '30rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={legende}
      >
        {/* Quadrillage */}
        {Array.from({ length: largeur + 1 }, (_, i) => (
          <line
            key={`v${i}`}
            x1={X(i)}
            y1={Y(0)}
            x2={X(i)}
            y2={Y(hauteur)}
            stroke="currentColor"
            strokeWidth="0.5"
            opacity="0.3"
          />
        ))}
        {Array.from({ length: hauteur + 1 }, (_, j) => (
          <line
            key={`h${j}`}
            x1={X(0)}
            y1={Y(j)}
            x2={X(largeur)}
            y2={Y(j)}
            stroke="currentColor"
            strokeWidth="0.5"
            opacity="0.3"
          />
        ))}

        {/* Les axes et leurs graduations */}
        <line x1={X(0)} y1={Y(0)} x2={X(largeur) + 16} y2={Y(0)} stroke="currentColor" strokeWidth="2" />
        <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(hauteur) - 14} stroke="currentColor" strokeWidth="2" />
        {Array.from({ length: largeur + 1 }, (_, i) => (
          <text key={`gx${i}`} x={X(i)} y={Y(0) + 20} textAnchor="middle" fontSize="13" fill="currentColor">
            {i}
          </text>
        ))}
        {Array.from({ length: hauteur + 1 }, (_, j) =>
          j === 0 ? null : (
            <text key={`gy${j}`} x={X(0) - 10} y={Y(j) + 5} textAnchor="end" fontSize="13" fill="currentColor">
              {j}
            </text>
          )
        )}

        {/* Les points */}
        {points.map((p) => (
          <g key={p.nom}>
            <circle cx={X(p.x)} cy={Y(p.y)} r="5" fill="var(--violet)" />
            <text
              x={X(p.x) + 10}
              y={Y(p.y) - 9}
              fontSize="17"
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

export default function LireDesCoordonnees() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const lu = exo.points.find((p) => p.nom === exo.lu)!;
  const reconnu = exo.points.find((p) => p.nom === exo.reconnu)!;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans un repère, chaque point est désigné par <strong>deux nombres</strong>, écrits entre parenthèses et
          séparés par un point-virgule. Le premier est l'<strong>abscisse</strong>, lue sur l'axe horizontal ; le
          second est l'<strong>ordonnée</strong>, lue sur l'axe vertical.
        </p>
        <div className="exercice-formule">
          M(3 ; 5) : on avance de 3 vers la droite, puis on monte de 5
        </div>
        <p>L'ordre n'est pas une convention décorative : (3 ; 5) et (5 ; 3) désignent deux points différents.</p>
      </Enonce>
      <Repere
        points={exo.points}
        largeur={exo.largeur}
        hauteur={exo.hauteur}
        legende={`Repère du plan avec quatre points : ${exo.points
          .map((p) => `${p.nom} d'abscisse ${p.x} et d'ordonnée ${p.y}`)
          .join(', ')}.`}
      />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {lu.nom}({lu.x} ; {lu.y}), et le point de coordonnées ({reconnu.x} ; {reconnu.y}) est bien{' '}
            {reconnu.nom}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'abscisse de {lu.nom}.</strong> On descend du point jusqu'à l'axe horizontal : on tombe
              sur <strong>{lu.x}</strong>. C'est le déplacement vers la droite depuis l'origine.
            </li>
            <li>
              <strong>Son ordonnée.</strong> Cette fois on se déplace horizontalement jusqu'à l'axe vertical :{' '}
              <strong>{lu.y}</strong>. On écrit donc {lu.nom}({lu.x} ; {lu.y}).
            </li>
            <li>
              <strong>Reconnaître un point.</strong> Pour ({reconnu.x} ; {reconnu.y}), on avance de{' '}
              {reconnu.x} sur l'axe horizontal, puis on monte de {reconnu.y} : on arrive sur{' '}
              <strong>{reconnu.nom}</strong>.
            </li>
            <li>
              <strong>L'ordre des coordonnées.</strong> C'est toujours{' '}
              <strong>l'abscisse d'abord</strong>, puis l'ordonnée — horizontal, puis vertical. Le point ({lu.y}{' '}
              ; {lu.x}) {lu.x === lu.y ? 'se trouverait être le même, mais c’est un hasard' : "n'est pas " + lu.nom}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Un moyen de ne plus hésiter : dans l'ordre alphabétique, <strong>a</strong>bscisse vient avant{' '}
              <strong>o</strong>rdonnée, comme dans le couple.
            </li>
            <li>
              Compte les <strong>carreaux depuis l'origine</strong>, le point où les deux axes se croisent, et
              non depuis le bord de la figure.
            </li>
            <li>
              Les coordonnées s'écrivent entre parenthèses, séparées par un point-virgule : {lu.nom}({lu.x} ;{' '}
              {lu.y}). La virgule est réservée aux nombres décimaux.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
