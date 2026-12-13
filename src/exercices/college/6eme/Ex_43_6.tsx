import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { effectifTotal, libelles, plusGrande, serieSurEchelle, type Categorie } from './_commun.ts';

/**
 * Exercice : lire un diagramme en bâtons.
 *
 *   La vraie difficulté n'est pas de voir quel bâton est le plus haut, mais
 *   de lire l'échelle : ici un carreau vaut `pas` unités, jamais 1. Un élève
 *   qui compte les carreaux sans regarder l'axe se trompe à coup sûr.
 */

/* ===== Logique ===== */

const CONTEXTES = [
  { titre: 'Activité choisie pour la journée sportive', axe: "Nombre d'élèves", sujet: 'élèves' },
  { titre: 'Animaux possédés par les élèves de 6e', axe: "Nombre d'élèves", sujet: 'élèves' },
  { titre: 'Emprunts du mois au CDI', axe: "Nombre d'emprunts", sujet: 'emprunts' },
  { titre: 'Couleur préférée des élèves interrogés', axe: 'Nombre de réponses', sujet: 'réponses' },
];

export type Exercice = {
  serie: Categorie[];
  /** Ce que vaut un carreau sur l'axe vertical. */
  pas: number;
  /** Les deux catégories dont on demande l'effectif. */
  demandees: [string, string];
  contexte: (typeof CONTEXTES)[number];
};

export function genererExercice(): Exercice {
  const noms = libelles(4);
  const pas = choisir([2, 5, 10]);
  const serie = serieSurEchelle(noms, pas, 1, 9);
  const [a, b] = melanger(serie).slice(0, 2);
  return { serie, pas, demandees: [a.nom, b.nom], contexte: choisir(CONTEXTES) };
}

const effectifDe = (exo: Exercice, nom: string) => exo.serie.find((c) => c.nom === nom)!.effectif;

export const premierDemande = (exo: Exercice) => effectifDe(exo, exo.demandees[0]);
export const secondDemande = (exo: Exercice) => effectifDe(exo, exo.demandees[1]);
export const total = (exo: Exercice) => effectifTotal(exo.serie);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'choix',
    id: 'echelle',
    libelle: <>Sur ce diagramme, combien d'unités représente un carreau de hauteur ?</>,
    attendu: String(exo.pas),
    enLigne: true,
    options: melanger([exo.pas, 1, exo.pas * 2, exo.pas === 2 ? 5 : exo.pas - 1]).map((n) => ({
      valeur: String(n),
      contenu: <>{n}</>,
    })),
  },
  {
    type: 'nombre',
    id: 'premier',
    libelle: (
      <>
        Combien de {exo.contexte.sujet} pour « <strong>{exo.demandees[0]}</strong> » ?
      </>
    ),
    attendu: premierDemande(exo),
    placeholder: 'Ex : 30',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'second',
    libelle: (
      <>
        Et pour « <strong>{exo.demandees[1]}</strong> » ?
      </>
    ),
    attendu: secondDemande(exo),
    placeholder: 'Ex : 15',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'total',
    libelle: <>Combien de {exo.contexte.sujet} ont été comptés en tout ?</>,
    attendu: total(exo),
    placeholder: 'Ex : 95',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

function Diagramme({ exo }: { exo: Exercice }) {
  const gauche = 72;
  const bas = 232;
  const hauteurUtile = 190;
  const maxCarreaux = Math.max(...exo.serie.map((c) => c.effectif / exo.pas)) + 1;
  const hCarreau = hauteurUtile / maxCarreaux;
  const largeurBarre = 46;
  const ecart = 28;
  const xDe = (i: number) => gauche + 24 + i * (largeurBarre + ecart);

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox="0 0 560 290"
        width="100%"
        style={{ maxWidth: '36rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Diagramme en bâtons : ${exo.contexte.titre}. Un carreau vaut ${exo.pas}. ${exo.serie
          .map((c) => `${c.nom} : ${c.effectif}`)
          .join(', ')}.`}
      >
        {/* Graduations horizontales, une par carreau */}
        {Array.from({ length: maxCarreaux + 1 }, (_, k) => (
          <g key={k}>
            <line
              x1={gauche}
              y1={bas - k * hCarreau}
              x2={530}
              y2={bas - k * hCarreau}
              stroke="currentColor"
              strokeWidth="0.5"
              opacity="0.35"
            />
            <text x={gauche - 10} y={bas - k * hCarreau + 5} textAnchor="end" fontSize="13" fill="currentColor">
              {k * exo.pas}
            </text>
          </g>
        ))}

        {/* Les axes */}
        <line x1={gauche} y1={bas} x2={530} y2={bas} stroke="currentColor" strokeWidth="2" />
        <line x1={gauche} y1={bas} x2={gauche} y2={bas - hauteurUtile - 10} stroke="currentColor" strokeWidth="2" />
        <text x={gauche - 54} y={bas - hauteurUtile - 18} fontSize="13" fill="currentColor">
          {exo.contexte.axe}
        </text>

        {/* Les bâtons */}
        {exo.serie.map((c, i) => {
          const h = (c.effectif / exo.pas) * hCarreau;
          return (
            <g key={c.nom}>
              <rect x={xDe(i)} y={bas - h} width={largeurBarre} height={h} fill="var(--violet)" />
              <text
                x={xDe(i) + largeurBarre / 2}
                y={bas + 20}
                textAnchor="middle"
                fontSize="13"
                fill="currentColor"
              >
                {c.nom}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function LireUnDiagrammeEnBatons() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const p = premierDemande(exo);
  const s = secondDemande(exo);
  const t = total(exo);
  const max = plusGrande(exo.serie);
  const carreauxPremier = p / exo.pas;
  const detail = exo.serie.map((c) => c.effectif).join(' + ');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Un <strong>diagramme en bâtons</strong> représente des effectifs par des rectangles de même largeur :
          plus l'effectif est grand, plus le bâton est haut. Avant toute lecture, il faut regarder{' '}
          <strong>l'axe vertical</strong> pour savoir ce que vaut un carreau.
        </p>
        <p>
          Ici, les graduations ne vont pas de 1 en 1 : lis les nombres écrits le long de l'axe avant de compter
          les carreaux.
        </p>
      </Enonce>
      <Diagramme exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            Un carreau vaut {exo.pas}, donc {p} pour « {exo.demandees[0]} », {s} pour « {exo.demandees[1]} », et{' '}
            {t} {exo.contexte.sujet} en tout.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Lire l'échelle.</strong> Sur l'axe vertical, les graduations successives portent 0,{' '}
              {exo.pas}, {exo.pas * 2}, {exo.pas * 3}… Un carreau vaut donc <strong>{exo.pas}</strong>, et non 1.
              C'est le point à vérifier avant tout le reste.
            </li>
            <li>
              <strong>Le premier bâton.</strong> Celui de « {exo.demandees[0]} » monte jusqu'à{' '}
              {carreauxPremier} carreaux. Son effectif est donc {carreauxPremier} × {exo.pas} ={' '}
              <strong>{p}</strong>.
            </li>
            <li>
              <strong>Le second bâton.</strong> Même méthode : {s / exo.pas} carreaux × {exo.pas} ={' '}
              <strong>{s}</strong>.
            </li>
            <li>
              <strong>Le total.</strong> On lit les quatre effectifs puis on additionne :{' '}
              {detail} = <strong>{t}</strong>. Le diagramme ne donne pas le total : il faut le calculer, comme
              avec un tableau.
            </li>
            <li>
              <strong>Au passage.</strong> Le bâton le plus haut est celui de « {max.nom} », avec{' '}
              {max.effectif}. La hauteur permet de comparer d'un coup d'œil, c'est tout l'intérêt de cette
              représentation.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              <strong>Regarde l'axe avant de compter.</strong> Compter 3 carreaux et répondre 3 est l'erreur
              classique quand un carreau vaut {exo.pas}.
            </li>
            <li>
              Les bâtons ont tous la même largeur : seule la <strong>hauteur</strong> porte l'information. Une
              largeur différente ne voudrait rien dire.
            </li>
            <li>
              Pour vérifier une lecture, repère la graduation la plus proche du sommet du bâton et compte à
              partir d'elle, pas depuis zéro.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
