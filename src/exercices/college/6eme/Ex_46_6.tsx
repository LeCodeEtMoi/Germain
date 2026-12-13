import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { courbeTemperature, type Mesure } from './_commun.ts';

/**
 * Exercice : lire un graphique cartésien.
 *
 *   Une courbe de températures au fil de la journée. On y lit une valeur à
 *   une heure donnée, le maximum, l'heure du maximum, et une variation entre
 *   deux instants — les quatre lectures attendues en Sixième.
 */

/* ===== Logique ===== */

const HEURES = [6, 8, 10, 12, 14, 16, 18, 20] as const;

const LIEUX = ['à Lyon', 'à Brest', 'à Toulouse', 'au sommet du Puy de Dôme', 'à Lille'];

export type Exercice = {
  mesures: Mesure[];
  /** L'heure dont on demande la température. */
  heureLue: number;
  /** Les deux heures entre lesquelles on demande la variation. */
  heureDebut: number;
  heureFin: number;
  lieu: string;
};

export function genererExercice(): Exercice {
  const mesures = courbeTemperature(HEURES);
  const sommet = mesures.reduce((m, x) => (x.valeur > m.valeur ? x : m));
  // Une heure de lecture qui n'est ni la première ni celle du maximum.
  const lisibles = mesures.filter((m) => m.heure !== sommet.heure && m.heure !== HEURES[0]);
  const heureLue = choisir(lisibles).heure;

  // On énumère les couples valides, plutôt que de tirer au hasard jusqu'à
  // tomber dessus : la variation demandée n'est alors jamais nulle.
  const couples: { debut: Mesure; fin: Mesure }[] = [];
  for (let i = 0; i < mesures.length; i++) {
    for (let j = i + 1; j < mesures.length; j++) {
      if (mesures[i].valeur !== mesures[j].valeur) couples.push({ debut: mesures[i], fin: mesures[j] });
    }
  }
  const couple = choisir(couples);

  return {
    mesures,
    heureLue,
    heureDebut: couple.debut.heure,
    heureFin: couple.fin.heure,
    lieu: choisir(LIEUX),
  };
}

const valeurA = (exo: Exercice, heure: number) => exo.mesures.find((m) => m.heure === heure)!.valeur;

export const maximum = (exo: Exercice) => exo.mesures.reduce((m, x) => (x.valeur > m.valeur ? x : m));
export const temperatureLue = (exo: Exercice) => valeurA(exo, exo.heureLue);
export const variation = (exo: Exercice) => valeurA(exo, exo.heureFin) - valeurA(exo, exo.heureDebut);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'lecture',
    libelle: (
      <>
        Quelle température relève-t-on à <strong>{exo.heureLue} h</strong> ?
      </>
    ),
    attendu: temperatureLue(exo),
    placeholder: 'Ex : 14',
    aide: 'Un nombre entier, en degrés.',
  },
  {
    type: 'nombre',
    id: 'maximum',
    libelle: <>Quelle est la température la plus élevée de la journée ?</>,
    attendu: maximum(exo).valeur,
    placeholder: 'Ex : 21',
    aide: 'Un nombre entier, en degrés.',
  },
  {
    type: 'choix',
    id: 'heureMax',
    libelle: <>À quelle heure cette température maximale est-elle atteinte ?</>,
    attendu: String(maximum(exo).heure),
    enLigne: true,
    options: melanger([
      maximum(exo).heure,
      ...melanger(exo.mesures.filter((m) => m.heure !== maximum(exo).heure).map((m) => m.heure)).slice(0, 3),
    ]).map((h) => ({ valeur: String(h), contenu: <>{h} h</> })),
  },
  {
    type: 'nombre',
    id: 'variation',
    libelle: (
      <>
        De combien de degrés la température a-t-elle varié entre <strong>{exo.heureDebut} h</strong> et{' '}
        <strong>{exo.heureFin} h</strong> ?
      </>
    ),
    attendu: Math.abs(variation(exo)),
    placeholder: 'Ex : 7',
    aide: 'Un nombre entier de degrés, sans signe.',
  },
];

/* ===== Affichage ===== */

function Graphique({ exo }: { exo: Exercice }) {
  const gauche = 62;
  const bas = 250;
  const droite = 500;
  const hautUtile = 200;

  const valeurs = exo.mesures.map((m) => m.valeur);
  const vMax = Math.ceil(Math.max(...valeurs) / 5) * 5 + 5;
  const pasX = (droite - gauche) / (exo.mesures.length - 1);
  const X = (i: number) => gauche + i * pasX;
  const Y = (v: number) => bas - (v / vMax) * hautUtile;
  const graduations = Array.from({ length: vMax / 5 + 1 }, (_, k) => k * 5);

  const ligne = exo.mesures.map((m, i) => `${X(i).toFixed(1)},${Y(m.valeur).toFixed(1)}`).join(' ');

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox="0 0 540 300"
        width="100%"
        style={{ maxWidth: '36rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Graphique de la température ${exo.lieu} au fil de la journée. ${exo.mesures
          .map((m) => `${m.heure} heures : ${m.valeur} degrés`)
          .join(', ')}.`}
      >
        {/* Grille horizontale */}
        {graduations.map((v) => (
          <g key={v}>
            <line x1={gauche} y1={Y(v)} x2={droite} y2={Y(v)} stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
            <text x={gauche - 10} y={Y(v) + 5} textAnchor="end" fontSize="13" fill="currentColor">
              {v}
            </text>
          </g>
        ))}
        {/* Grille verticale */}
        {exo.mesures.map((m, i) => (
          <g key={m.heure}>
            <line x1={X(i)} y1={bas} x2={X(i)} y2={Y(vMax)} stroke="currentColor" strokeWidth="0.5" opacity="0.3" />
            <text x={X(i)} y={bas + 20} textAnchor="middle" fontSize="13" fill="currentColor">
              {m.heure}
            </text>
          </g>
        ))}

        <line x1={gauche} y1={bas} x2={droite} y2={bas} stroke="currentColor" strokeWidth="2" />
        <line x1={gauche} y1={bas} x2={gauche} y2={Y(vMax)} stroke="currentColor" strokeWidth="2" />
        <text x={gauche - 48} y={Y(vMax) - 8} fontSize="13" fill="currentColor">
          Température (°C)
        </text>
        <text x={droite - 40} y={bas + 40} fontSize="13" fill="currentColor">
          Heure
        </text>

        <polyline points={ligne} fill="none" stroke="var(--violet)" strokeWidth="2.5" />
        {exo.mesures.map((m, i) => (
          <circle key={m.heure} cx={X(i)} cy={Y(m.valeur)} r="4" fill="var(--violet)" />
        ))}
      </svg>
    </div>
  );
}

export default function LireUnGraphique() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const lue = temperatureLue(exo);
  const max = maximum(exo);
  const vDebut = exo.mesures.find((m) => m.heure === exo.heureDebut)!.valeur;
  const vFin = exo.mesures.find((m) => m.heure === exo.heureFin)!.valeur;
  const ecart = Math.abs(variation(exo));
  const monte = vFin > vDebut;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Ce graphique donne la température relevée {exo.lieu} au cours d'une journée. L'axe horizontal porte les{' '}
          <strong>heures</strong>, l'axe vertical les <strong>degrés</strong>. Chaque point relie une heure à la
          température mesurée à ce moment-là.
        </p>
      </Enonce>
      <Graphique exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {lue} °C à {exo.heureLue} h, un maximum de {max.valeur} °C atteint à {max.heure} h, et{' '}
            {ecart} °C d'écart entre {exo.heureDebut} h et {exo.heureFin} h.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Lire une valeur.</strong> On part de {exo.heureLue} sur l'axe horizontal, on monte jusqu'au
              point de la courbe, puis on lit à gauche : <strong>{lue} °C</strong>. Les deux déplacements se font
              toujours dans cet ordre, à angle droit.
            </li>
            <li>
              <strong>Le maximum.</strong> C'est le point le plus haut de la courbe :{' '}
              <strong>{max.valeur} °C</strong>. La question demande une température, donc un nombre de degrés —
              pas une heure.
            </li>
            <li>
              <strong>L'heure du maximum.</strong> Une fois le point le plus haut repéré, on redescend vers l'axe
              horizontal : il est atteint à <strong>{max.heure} h</strong>. C'est la même lecture que la
              précédente, dans l'autre sens.
            </li>
            <li>
              <strong>La variation.</strong> À {exo.heureDebut} h il fait {vDebut} °C, à {exo.heureFin} h il
              fait {vFin} °C. La température a donc {monte ? 'augmenté' : 'baissé'} de{' '}
              {Math.max(vDebut, vFin)} − {Math.min(vDebut, vFin)} = <strong>{ecart} °C</strong>.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Distingue bien les deux axes : une <strong>heure</strong> se lit en bas, une{' '}
              <strong>température</strong> à gauche. Répondre « {max.heure} » à la question du maximum revient à
              confondre les deux.
            </li>
            <li>
              Les points sont reliés pour montrer l'allure de la journée, mais seuls les points marqués
              correspondent à de vraies mesures. Entre deux points, la ligne est une estimation.
            </li>
            <li>
              Une variation se calcule par soustraction, et on précise toujours si la grandeur a monté ou
              baissé : le nombre seul ne le dit pas.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
