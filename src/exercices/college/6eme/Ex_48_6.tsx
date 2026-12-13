import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { rectangleIncomplet, type Point } from './_commun.ts';

/**
 * Exercice : placer un point dans un repère.
 *
 *   Trois sommets d'un rectangle à côtés parallèles aux axes sont donnés ;
 *   il faut trouver le quatrième. Cela oblige à raisonner sur les
 *   coordonnées plutôt qu'à les lire : deux sommets d'un même côté
 *   horizontal partagent leur ordonnée, deux sommets d'un même côté vertical
 *   partagent leur abscisse.
 */

/* ===== Logique ===== */

const NOMS = ['R', 'S', 'T', 'U'] as const;

export type Exercice = {
  connus: Point[];
  manquant: Point;
  largeur: number;
  hauteur: number;
  /** Les deux sommets connus dont on interroge le point commun. */
  paire: [string, string];
  /** Ce qu'ils partagent : « abscisse » ou « ordonnée ». */
  partage: 'abscisse' | 'ordonnée';
};

export function genererExercice(): Exercice {
  const largeur = 10;
  const hauteur = 8;
  const { connus, manquant } = rectangleIncomplet(largeur, hauteur, NOMS);

  // Parmi les trois sommets connus, on trouve une paire alignée horizontalement
  // et une paire alignée verticalement. On en tire une au hasard.
  const paires: { paire: [string, string]; partage: 'abscisse' | 'ordonnée' }[] = [];
  for (let i = 0; i < connus.length; i++) {
    for (let j = i + 1; j < connus.length; j++) {
      if (connus[i].x === connus[j].x) paires.push({ paire: [connus[i].nom, connus[j].nom], partage: 'abscisse' });
      if (connus[i].y === connus[j].y) paires.push({ paire: [connus[i].nom, connus[j].nom], partage: 'ordonnée' });
    }
  }
  const tiree = choisir(paires);

  return { connus, manquant, largeur, hauteur, paire: tiree.paire, partage: tiree.partage };
}

export const largeurRectangle = (exo: Exercice) => {
  const xs = [...exo.connus.map((p) => p.x), exo.manquant.x];
  return Math.max(...xs) - Math.min(...xs);
};

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'abscisse',
    libelle: (
      <>
        Quelle doit être l'<strong>abscisse</strong> du point {exo.manquant.nom} pour que{' '}
        {exo.connus.map((p) => p.nom).join(', ')} et {exo.manquant.nom} soient les sommets d'un rectangle ?
      </>
    ),
    attendu: exo.manquant.x,
    placeholder: 'Ex : 7',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'ordonnee',
    libelle: (
      <>
        Et son <strong>ordonnée</strong> ?
      </>
    ),
    attendu: exo.manquant.y,
    placeholder: 'Ex : 5',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'partage',
    libelle: (
      <>
        Que partagent les points {exo.paire[0]} et {exo.paire[1]} ?
      </>
    ),
    attendu: `la même ${exo.partage}`,
    enLigne: true,
    options: melanger([`la même abscisse`, `la même ordonnée`, 'rien de commun']).map((t) => ({
      valeur: t,
      contenu: <>{t}</>,
    })),
  },
  {
    type: 'nombre',
    id: 'largeur',
    libelle: <>Combien de carreaux mesure le rectangle dans le sens horizontal ?</>,
    attendu: largeurRectangle(exo),
    placeholder: 'Ex : 5',
    aide: 'Un nombre entier de carreaux.',
  },
];

/* ===== Affichage ===== */

function RepereIncomplet({ exo }: { exo: Exercice }) {
  const marge = 42;
  const pas = 36;
  const largeurSvg = marge + exo.largeur * pas + 24;
  const hauteurSvg = marge + exo.hauteur * pas + 30;
  const X = (x: number) => marge + x * pas;
  const Y = (y: number) => hauteurSvg - 30 - y * pas;

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox={`0 0 ${largeurSvg} ${hauteurSvg}`}
        width="100%"
        style={{ maxWidth: '30rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Repère du plan avec trois sommets d'un rectangle : ${exo.connus
          .map((p) => `${p.nom} d'abscisse ${p.x} et d'ordonnée ${p.y}`)
          .join(', ')}. Le quatrième sommet n'est pas placé.`}
      >
        {Array.from({ length: exo.largeur + 1 }, (_, i) => (
          <line key={`v${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(exo.hauteur)} stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        ))}
        {Array.from({ length: exo.hauteur + 1 }, (_, j) => (
          <line key={`h${j}`} x1={X(0)} y1={Y(j)} x2={X(exo.largeur)} y2={Y(j)} stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
        ))}

        <line x1={X(0)} y1={Y(0)} x2={X(exo.largeur) + 16} y2={Y(0)} stroke="currentColor" strokeWidth="2" />
        <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(exo.hauteur) - 14} stroke="currentColor" strokeWidth="2" />
        {Array.from({ length: exo.largeur + 1 }, (_, i) => (
          <text key={`gx${i}`} x={X(i)} y={Y(0) + 20} textAnchor="middle" fontSize="13" fill="currentColor">
            {i}
          </text>
        ))}
        {Array.from({ length: exo.hauteur + 1 }, (_, j) =>
          j === 0 ? null : (
            <text key={`gy${j}`} x={X(0) - 10} y={Y(j) + 5} textAnchor="end" fontSize="13" fill="currentColor">
              {j}
            </text>
          )
        )}

        {/* Les trois côtés déjà traçables, en pointillés */}
        {exo.connus.map((p) =>
          exo.connus
            .filter((q) => q !== p && (q.x === p.x || q.y === p.y))
            .map((q) => (
              <line
                key={`${p.nom}${q.nom}`}
                x1={X(p.x)}
                y1={Y(p.y)}
                x2={X(q.x)}
                y2={Y(q.y)}
                stroke="var(--lavande)"
                strokeWidth="2"
                strokeDasharray="6 5"
              />
            ))
        )}

        {exo.connus.map((p) => (
          <g key={p.nom}>
            <circle cx={X(p.x)} cy={Y(p.y)} r="5" fill="var(--violet)" />
            <text x={X(p.x) + 10} y={Y(p.y) - 9} fontSize="17" fontWeight="700" fill="var(--violet)">
              {p.nom}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function PlacerUnPoint() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const m = exo.manquant;
  const memeX = exo.connus.find((p) => p.x === m.x)!;
  const memeY = exo.connus.find((p) => p.y === m.y)!;
  const oppose = exo.connus.find((p) => p.x !== m.x && p.y !== m.y)!;
  const larg = largeurRectangle(exo);
  const ys = [...exo.connus.map((p) => p.y), m.y];
  const haut = Math.max(...ys) - Math.min(...ys);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Trois sommets d'un rectangle sont placés dans le repère ; les côtés déjà traçables sont en pointillés.
          Le quatrième sommet, {m.nom}, reste à trouver.
        </p>
        <p>
          Dans un rectangle dont les côtés suivent le quadrillage, deux sommets d'un même côté{' '}
          <strong>horizontal</strong> ont la même ordonnée, et deux sommets d'un même côté{' '}
          <strong>vertical</strong> ont la même abscisse. Cela suffit pour placer {m.nom} sans tâtonner.
        </p>
      </Enonce>
      <RepereIncomplet exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {m.nom}({m.x} ; {m.y}) complète le rectangle, qui mesure {larg} carreaux de large et{' '}
            {haut} de haut.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'abscisse de {m.nom}.</strong> Le point {m.nom} est sur le même côté vertical que{' '}
              {memeX.nom}({memeX.x} ; {memeX.y}), donc il a la même abscisse : <strong>{m.x}</strong>.
            </li>
            <li>
              <strong>Son ordonnée.</strong> Il est aussi sur le même côté horizontal que {memeY.nom}(
              {memeY.x} ; {memeY.y}), donc il en reprend l'ordonnée : <strong>{m.y}</strong>. Le quatrième
              sommet est donc {m.nom}({m.x} ; {m.y}).
            </li>
            <li>
              <strong>Une vérification.</strong> {oppose.nom}({oppose.x} ; {oppose.y}) est le sommet opposé à{' '}
              {m.nom} : il ne partage avec lui ni abscisse ni ordonnée. C'est exactement ce qu'on attend des deux
              extrémités d'une diagonale.
            </li>
            <li>
              <strong>Ce que partagent {exo.paire[0]} et {exo.paire[1]}.</strong> Ces deux points sont sur un
              même côté, donc ils ont <strong>la même {exo.partage}</strong>.
            </li>
            <li>
              <strong>La largeur.</strong> On compte l'écart entre les deux abscisses du rectangle :{' '}
              <strong>{larg} carreaux</strong>. Le rectangle fait {haut} carreaux de haut — et comme{' '}
              {larg === haut ? 'les deux sont égaux, c’est même un carré' : 'les deux diffèrent, ce n’est pas un carré'}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Ne cherche pas le quatrième sommet à l'œil : <strong>déduis ses coordonnées</strong> de celles des
              deux sommets voisins. L'une vient de l'un, l'autre vient de l'autre.
            </li>
            <li>
              Le sommet opposé ne sert pas à trouver les coordonnées, mais à vérifier : il doit différer de{' '}
              {m.nom} sur les deux coordonnées à la fois.
            </li>
            <li>
              Une longueur se compte en <strong>carreaux entre les points</strong>, pas en traits du
              quadrillage : d'une abscisse {Math.min(...exo.connus.map((p) => p.x), m.x)} à{' '}
              {Math.max(...exo.connus.map((p) => p.x), m.x)}, il y a {larg} carreaux.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
