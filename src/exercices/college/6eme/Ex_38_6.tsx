import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, reduire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : les échelles.
 *
 *   Une échelle 1/n est un coefficient de proportionnalité : 1 cm sur le
 *   dessin représente n cm en réalité. Tout le travail consiste à ne pas se
 *   tromper de sens, et à soigner les conversions d'unités.
 */

/* ===== Logique ===== */

const PLANS = [
  { quoi: 'le plan du gymnase', mesure: 'la longueur du terrain' },
  { quoi: "le plan d'un appartement", mesure: 'la longueur du salon' },
  { quoi: 'le plan du collège', mesure: 'la longueur du préau' },
];

const CARTES = [
  { quoi: 'une carte de randonnée', trajet: 'le sentier du lac' },
  { quoi: 'une carte routière', trajet: 'la route entre les deux villages' },
];

export type Exercice = {
  /** Échelle du plan : 1/n. */
  n: number;
  /** Une longueur mesurée sur le plan, en centimètres. */
  planCm: number;
  /** Une longueur réelle, en mètres, dont on cherche la mesure sur le plan. */
  reelM: number;
  /** Échelle de la carte : 1/m. */
  m: number;
  /** Une longueur mesurée sur la carte, en centimètres. */
  carteCm: number;
  plan: (typeof PLANS)[number];
  carte: (typeof CARTES)[number];
};

export function genererExercice(): Exercice {
  return {
    n: choisir([50, 100, 200, 250, 500]),
    planCm: entier(3, 24),
    reelM: entier(4, 40),
    m: choisir([25000, 50000]),
    carteCm: entier(3, 18),
    plan: choisir(PLANS),
    carte: choisir(CARTES),
  };
}

/** La longueur réelle, en mètres : planCm × n centimètres, divisés par 100. */
export const reelleEnMetres = (exo: Exercice): Decimal => reduire(dec(exo.planCm * exo.n, 2));

/** La longueur sur le plan, en centimètres : reelM × 100 ÷ n. */
export const surLePlan = (exo: Exercice): Decimal => reduire(dec((exo.reelM * 1000) / exo.n, 1));

/** La distance réelle, en kilomètres : carteCm × m centimètres, divisés par 100 000. */
export const reelleEnKm = (exo: Exercice): Decimal => reduire(dec((exo.carteCm * exo.m) / 1000, 2));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'reelle',
    libelle: (
      <>
        Sur {exo.plan.quoi}, à l'échelle <strong>1/{exo.n}</strong>, {exo.plan.mesure} mesure{' '}
        <strong>{exo.planCm} cm</strong>. Quelle est sa longueur réelle, <strong>en mètres</strong> ?
      </>
    ),
    verifier: verifierDecimal(reelleEnMetres(exo)),
    placeholder: 'Ex : 12,5',
    aide: 'La longueur en mètres, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'surPlan',
    libelle: (
      <>
        Sur ce même plan, quelle longueur <strong>en centimètres</strong> représenterait un mur de{' '}
        <strong>{exo.reelM} m</strong> ?
      </>
    ),
    verifier: verifierDecimal(surLePlan(exo)),
    placeholder: 'Ex : 8,4',
    aide: 'La longueur en centimètres, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'carte',
    libelle: (
      <>
        Sur {exo.carte.quoi} à l'échelle <strong>1/{espacer(exo.m)}</strong>,{' '}
        {exo.carte.trajet} mesure <strong>{exo.carteCm} cm</strong>. Quelle est sa longueur réelle,{' '}
        <strong>en kilomètres</strong> ?
      </>
    ),
    verifier: verifierDecimal(reelleEnKm(exo)),
    placeholder: 'Ex : 3,5',
    aide: 'La longueur en kilomètres, sans écrire l’unité.',
  },
  {
    type: 'choix',
    id: 'sens',
    libelle: (
      <>
        Sur un plan à l'échelle 1/{exo.n}, comment sont les distances réelles par rapport à celles du plan ?
      </>
    ),
    attendu: `${exo.n} fois plus grandes`,
    enLigne: true,
    options: [
      { valeur: `${exo.n} fois plus grandes`, contenu: <>{exo.n} fois plus grandes</> },
      { valeur: `${exo.n} fois plus petites`, contenu: <>{exo.n} fois plus petites</> },
      { valeur: 'identiques', contenu: <>identiques</> },
    ],
  },
];

/* ===== Affichage ===== */

/**
 * Sépare les milliers par une espace insécable, sans passer par
 * toLocaleString : le rendu serveur et le rendu client restent identiques.
 */
function espacer(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
}

export default function Echelles() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const metres = reelleEnMetres(exo);
  const planCm = surLePlan(exo);
  const km = reelleEnKm(exo);
  const reelCm = exo.planCm * exo.n;
  const carteCmReels = exo.carteCm * exo.m;
  const unCmEnM = reduire(dec(exo.n, 2));
  const unCmEnKm = reduire(dec(exo.m / 1000, 2));

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Une échelle <strong>1/{exo.n}</strong> signifie que <strong>1 cm sur le dessin représente{' '}
          {exo.n} cm en réalité</strong>. C'est un coefficient de proportionnalité : toutes les longueurs réelles
          s'obtiennent en multipliant les longueurs du dessin par {exo.n}.
        </p>
        <div className="exercice-formule">
          longueur réelle = longueur sur le dessin × {exo.n}
          <br />
          longueur sur le dessin = longueur réelle ÷ {exo.n}
        </div>
        <p>
          Le piège n'est pas la multiplication, mais les <strong>unités</strong> : le coefficient travaille en
          centimètres, alors que la réponse est souvent demandée en mètres ou en kilomètres.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Échelle du plan', `1/${exo.n}`],
          ['1 cm sur ce plan', `${ecrire(unCmEnM)} m en réalité`],
          ['Échelle de la carte', `1/${espacer(exo.m)}`],
          ['1 cm sur cette carte', `${ecrire(unCmEnKm)} km en réalité`],
        ]}
      />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            {ecrire(metres)} m en réalité, {ecrire(planCm)} cm sur le plan, et {ecrire(km)} km pour{' '}
            {exo.carte.trajet}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Du plan vers la réalité.</strong> On multiplie par l'échelle : {exo.planCm} ×{' '}
              {exo.n} = {reelCm} cm. Puis on convertit, car la question demande des mètres :{' '}
              {reelCm} cm = <strong>{ecrire(metres)} m</strong> (on divise par 100).
            </li>
            <li>
              <strong>De la réalité vers le plan.</strong> Cette fois on divise. {exo.reelM} m font{' '}
              {exo.reelM * 100} cm, et {exo.reelM * 100} ÷ {exo.n} = <strong>{ecrire(planCm)} cm</strong> sur le
              plan. Convertir <em>avant</em> de diviser évite de mélanger mètres et centimètres.
            </li>
            <li>
              <strong>La carte.</strong> {exo.carteCm} × {espacer(exo.m)} ={' '}
              {espacer(carteCmReels)} cm. Il reste à passer en kilomètres, en divisant par
              100 000 : <strong>{ecrire(km)} km</strong>. Autre chemin, plus rapide : 1 cm vaut{' '}
              {ecrire(unCmEnKm)} km, donc {exo.carteCm} × {ecrire(unCmEnKm)} = {ecrire(km)} km.
            </li>
            <li>
              <strong>Le sens de l'échelle.</strong> Le 1 est en haut de la fraction, donc le dessin est{' '}
              <em>plus petit</em> que la réalité : les distances réelles sont{' '}
              <strong>{exo.n} fois plus grandes</strong>. Une échelle réduit presque toujours — sauf pour les
              dessins de pièces minuscules, où l'on trouve des échelles comme 10/1.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Écris toujours l'unité à côté de chaque nombre. La plupart des erreurs d'échelle sont des erreurs de
              conversion, pas de multiplication.
            </li>
            <li>
              Rappels utiles : 1 m = 100 cm, 1 km = 1 000 m = 100 000 cm.
            </li>
            <li>
              Vérifie la vraisemblance. {ecrire(metres)} m pour {exo.plan.mesure} est plausible ; si tu trouvais
              des centaines de mètres, c'est que la division par 100 a été oubliée.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
