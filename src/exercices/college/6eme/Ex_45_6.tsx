import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, frac, libelles, simplifier, texF } from './_commun.ts';

/**
 * Exercice : lire un diagramme circulaire.
 *
 *   Le disque entier représente l'effectif total. Chaque secteur en est une
 *   fraction, choisie simple ici (demi, quart, huitième) pour qu'elle se lise
 *   à l'œil. Le total est un multiple de 8 : tous les effectifs tombent juste.
 */

/* ===== Logique ===== */

/** Les répartitions possibles, en huitièmes de disque. */
const REPARTITIONS = [
  [4, 2, 1, 1],
  [4, 2, 2],
  [6, 1, 1],
  [4, 3, 1],
] as const;

const CONTEXTES = [
  { titre: 'Répartition des élèves par activité', sujet: 'élèves' },
  { titre: 'Répartition des emprunts du mois', sujet: 'emprunts' },
  { titre: 'Répartition des réponses au sondage', sujet: 'réponses' },
];

export type Secteur = { nom: string; huitiemes: number };

export type Exercice = {
  secteurs: Secteur[];
  /** L'effectif total, multiple de 8. */
  total: number;
  /** Le secteur dont on demande la fraction. */
  interroge: string;
  contexte: (typeof CONTEXTES)[number];
};

export function genererExercice(): Exercice {
  const repartition = choisir(REPARTITIONS);
  const noms = libelles(repartition.length);
  const secteurs = noms.map((nom, i) => ({ nom, huitiemes: repartition[i] }));
  const plusGrand = secteurs.reduce((m, s) => (s.huitiemes > m.huitiemes ? s : m));
  const autres = secteurs.filter((s) => s.nom !== plusGrand.nom);
  return {
    secteurs,
    total: entier(5, 25) * 8,
    interroge: choisir(autres).nom,
    contexte: choisir(CONTEXTES),
  };
}

export const plusGrandSecteur = (exo: Exercice) =>
  exo.secteurs.reduce((m, s) => (s.huitiemes > m.huitiemes ? s : m));

export const secteurInterroge = (exo: Exercice) => exo.secteurs.find((s) => s.nom === exo.interroge)!;

export const effectifDe = (exo: Exercice, s: Secteur) => (exo.total / 8) * s.huitiemes;

export const pourcentageDuPlusGrand = (exo: Exercice) => (plusGrandSecteur(exo).huitiemes * 100) / 8;

export const questions = (exo: Exercice): Question[] => {
  const grand = plusGrandSecteur(exo);
  const petit = secteurInterroge(exo);
  const fractionPetit = simplifier(frac(petit.huitiemes, 8));
  // Trois erreurs typiques : comparer au reste au lieu du tout, inverser la
  // fraction, se tromper d'une part.
  const leurres = [
    simplifier(frac(petit.huitiemes, 8 - petit.huitiemes)),
    simplifier(frac(8, petit.huitiemes)),
    simplifier(frac(petit.huitiemes + 1, 8)),
  ];
  const options = [fractionPetit, ...leurres].filter(
    (f, i, liste) => liste.findIndex((g) => g.num === f.num && g.den === f.den) === i
  );
  return [
    {
      type: 'nombre',
      id: 'grand',
      libelle: (
        <>
          Combien de {exo.contexte.sujet} pour « <strong>{grand.nom}</strong> » ?
        </>
      ),
      attendu: effectifDe(exo, grand),
      placeholder: 'Ex : 60',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'petit',
      libelle: (
        <>
          Et pour « <strong>{petit.nom}</strong> » ?
        </>
      ),
      attendu: effectifDe(exo, petit),
      placeholder: 'Ex : 15',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'fraction',
      libelle: (
        <>
          Quelle fraction du disque le secteur « {petit.nom} » occupe-t-il ?
        </>
      ),
      attendu: `${fractionPetit.num}/${fractionPetit.den}`,
      enLigne: true,
      options: melanger(options).map((f) => ({
        valeur: `${f.num}/${f.den}`,
        contenu: <MathTex tex={texF(f)} />,
      })),
    },
    {
      type: 'nombre',
      id: 'pourcentage',
      libelle: (
        <>
          Quel pourcentage du total le secteur « {grand.nom} » représente-t-il ?
        </>
      ),
      attendu: pourcentageDuPlusGrand(exo),
      placeholder: 'Ex : 50',
      aide: 'Un nombre entier, sans le signe %.',
    },
  ];
};

/* ===== Affichage ===== */

/** Le point du cercle à `huitiemes` huitièmes de tour, en partant du haut. */
function pointSur(cx: number, cy: number, r: number, huitiemes: number) {
  const angle = (huitiemes / 8) * 2 * Math.PI - Math.PI / 2;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

function Camembert({ exo }: { exo: Exercice }) {
  const cx = 150;
  const cy = 150;
  const r = 110;
  // Un violet par secteur, du plus soutenu au plus clair.
  const teintes = ['var(--violet)', 'var(--lavande)', 'var(--violet-profond)', 'var(--craie)'];

  let depart = 0;
  const parts = exo.secteurs.map((s, i) => {
    const debut = pointSur(cx, cy, r, depart);
    const fin = pointSur(cx, cy, r, depart + s.huitiemes);
    const grandArc = s.huitiemes > 4 ? 1 : 0;
    const milieu = pointSur(cx, cy, r * 0.62, depart + s.huitiemes / 2);
    const chemin = `M ${cx} ${cy} L ${debut.x.toFixed(2)} ${debut.y.toFixed(2)} A ${r} ${r} 0 ${grandArc} 1 ${fin.x.toFixed(2)} ${fin.y.toFixed(2)} Z`;
    depart += s.huitiemes;
    return { ...s, chemin, teinte: teintes[i % teintes.length], milieu };
  });

  return (
    <div className="exercice-tableau-conteneur">
      <svg
        viewBox="0 0 520 300"
        width="100%"
        style={{ maxWidth: '32rem', height: 'auto', display: 'block', margin: '0 auto' }}
        role="img"
        aria-label={`Diagramme circulaire : ${exo.contexte.titre}. ${exo.secteurs
          .map((s) => `${s.nom} occupe ${s.huitiemes} huitièmes du disque`)
          .join(', ')}.`}
      >
        {parts.map((p) => (
          <path key={p.nom} d={p.chemin} fill={p.teinte} stroke="var(--papier)" strokeWidth="2" />
        ))}
        {/* La légende, à droite du disque */}
        {parts.map((p, i) => (
          <g key={`legende-${p.nom}`}>
            <rect x={300} y={60 + i * 34} width={18} height={18} fill={p.teinte} stroke="currentColor" strokeWidth="1" />
            <text x={328} y={75 + i * 34} fontSize="15" fill="currentColor">
              {p.nom}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function LireUnDiagrammeCirculaire() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const grand = plusGrandSecteur(exo);
  const petit = secteurInterroge(exo);
  const effGrand = effectifDe(exo, grand);
  const effPetit = effectifDe(exo, petit);
  const unHuitieme = exo.total / 8;
  const fGrand = simplifier(frac(grand.huitiemes, 8));
  const fPetit = simplifier(frac(petit.huitiemes, 8));
  const pct = pourcentageDuPlusGrand(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans un <strong>diagramme circulaire</strong>, le disque entier représente le total. Chaque secteur en
          est une part, et sa taille est proportionnelle à l'effectif qu'il représente.
        </p>
        <p>
          Ici le total est de <strong>{exo.total} {exo.contexte.sujet}</strong>, et le disque est partagé en
          huitièmes : chaque huitième vaut donc {exo.total} ÷ 8 = {unHuitieme} {exo.contexte.sujet}.
        </p>
      </Enonce>
      <Camembert exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {effGrand} {exo.contexte.sujet} pour « {grand.nom} », {effPetit} pour « {petit.nom} », soit{' '}
            {fPetit.num}/{fPetit.den} du disque, et {pct} % pour le plus grand secteur.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Un huitième du disque.</strong> Le total vaut {exo.total}, donc chaque huitième représente{' '}
              {exo.total} ÷ 8 = <strong>{unHuitieme}</strong> {exo.contexte.sujet}. C'est la clé de toutes les
              lectures.
            </li>
            <li>
              <strong>Le plus grand secteur.</strong> « {grand.nom} » occupe {grand.huitiemes} huitièmes, soit{' '}
              <MathTex tex={texF(fGrand)} /> du disque. Son effectif est {unHuitieme} × {grand.huitiemes} ={' '}
              <strong>{effGrand}</strong>.
            </li>
            <li>
              <strong>Le secteur « {petit.nom} ».</strong> Il occupe {petit.huitiemes} huitième
              {petit.huitiemes > 1 ? 's' : ''}, donc {unHuitieme} × {petit.huitiemes} ={' '}
              <strong>{effPetit}</strong>.
            </li>
            <li>
              <strong>La fraction, écrite simplement.</strong>{' '}
              <MathTex tex={`\\dfrac{${petit.huitiemes}}{8}`} />
              {fPetit.den !== 8 ? (
                <>
                  {' '}
                  se simplifie en <MathTex tex={texF(fPetit)} />.
                </>
              ) : (
                <> est déjà irréductible.</>
              )}
            </li>
            <li>
              <strong>Le pourcentage.</strong> Un pourcentage rapporte à 100 :{' '}
              <MathTex tex={`${texF(fGrand)} = \\dfrac{${pct}}{100}`} />, donc{' '}
              <strong>{pct} %</strong>. On peut le retrouver autrement : {grand.huitiemes} × 100 ÷ 8 = {pct}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Un diagramme circulaire montre des <strong>parts du total</strong>, pas des effectifs. Sans
              connaître le total, on ne peut lire que des fractions.
            </li>
            <li>
              Repère d'abord les secteurs faciles : la moitié du disque, le quart, le huitième. Les autres se
              déduisent par comparaison.
            </li>
            <li>
              Les parts d'un disque s'additionnent toujours pour faire le tout : ici{' '}
              {exo.secteurs.map((s) => s.huitiemes).join(' + ')} = 8 huitièmes, soit 100 % du total.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
