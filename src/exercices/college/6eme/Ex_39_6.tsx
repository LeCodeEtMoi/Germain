import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, kmParHeure, reduire, verifierDecimal } from './_commun.ts';

/**
 * Exercice : vitesse constante.
 *
 *   À vitesse constante, distance et durée sont proportionnelles. Le
 *   coefficient est la vitesse. On travaille en mètres par minute, ce qui
 *   garde tous les nombres entiers, puis on convertit en km/h à la fin.
 */

/* ===== Logique ===== */

const DEPLACEMENTS = [
  { qui: 'Une marcheuse', pronom: 'elle', verbe: 'marche', vitesses: [60, 75, 80, 90, 100] },
  { qui: 'Un coureur', pronom: 'il', verbe: 'court', vitesses: [150, 180, 200, 220, 250] },
  { qui: 'Une cycliste', pronom: 'elle', verbe: 'roule', vitesses: [250, 300, 350, 400, 450] },
  { qui: 'Un tramway', pronom: 'il', verbe: 'avance', vitesses: [300, 400, 500, 600] },
];

export type Exercice = {
  /** La vitesse, en mètres par minute. */
  vitesse: number;
  /** La durée annoncée dans l'énoncé. */
  minutes: number;
  /** Une seconde durée, pour prévoir une distance. */
  minutesBis: number;
  /** Un nombre de minutes dont on donnera la distance, pour retrouver la durée. */
  minutesInverse: number;
  deplacement: (typeof DEPLACEMENTS)[number];
};

export function genererExercice(): Exercice {
  const deplacement = choisir(DEPLACEMENTS);
  return {
    vitesse: choisir(deplacement.vitesses),
    minutes: entier(4, 12),
    minutesBis: entier(15, 45),
    minutesInverse: entier(6, 30),
    deplacement,
  };
}

export const distanceEnonce = (exo: Exercice) => exo.vitesse * exo.minutes;
export const distanceBis = (exo: Exercice) => exo.vitesse * exo.minutesBis;
export const distanceInverse = (exo: Exercice) => exo.vitesse * exo.minutesInverse;
export const vitesseKmH = (exo: Exercice) => kmParHeure(exo.vitesse);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'parMinute',
    libelle: (
      <>
        {exo.deplacement.qui} {exo.deplacement.verbe} à allure constante et parcourt{' '}
        <strong>{distanceEnonce(exo)} m</strong> en {exo.minutes} minutes. Combien de mètres{' '}
        {`parcourt-${exo.deplacement.pronom}`} en une minute ?
      </>
    ),
    attendu: exo.vitesse,
    placeholder: 'Ex : 250',
    aide: 'Un nombre entier, en mètres.',
  },
  {
    type: 'nombre',
    id: 'distanceBis',
    libelle: <>Quelle distance, en mètres, parcourt-on alors en {exo.minutesBis} minutes ?</>,
    attendu: distanceBis(exo),
    placeholder: 'Ex : 7500',
    aide: 'Un nombre entier, en mètres.',
  },
  {
    type: 'nombre',
    id: 'duree',
    libelle: (
      <>
        Combien de minutes faut-il pour parcourir <strong>{distanceInverse(exo)} m</strong> ?
      </>
    ),
    attendu: exo.minutesInverse,
    placeholder: 'Ex : 18',
    aide: 'Un nombre entier, en minutes.',
  },
  {
    type: 'expression',
    id: 'kmh',
    libelle: <>Quelle est cette vitesse exprimée en kilomètres par heure ?</>,
    verifier: verifierDecimal(vitesseKmH(exo)),
    placeholder: 'Ex : 15',
    aide: 'Un nombre, sans écrire l’unité.',
  },
];

/* ===== Affichage ===== */

export default function VitesseConstante() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const d1 = distanceEnonce(exo);
  const d2 = distanceBis(exo);
  const d3 = distanceInverse(exo);
  const kmh = vitesseKmH(exo);
  const metresParHeure = exo.vitesse * 60;
  const kmBis = reduire(dec(d2, 3));

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          À <strong>allure constante</strong>, la distance parcourue et la durée sont proportionnelles : rouler
          deux fois plus longtemps, c'est parcourir deux fois plus de chemin. Le coefficient de proportionnalité
          est la <strong>vitesse</strong>.
        </p>
        <div className="exercice-formule">
          distance = vitesse × durée
          <br />
          durée = distance ÷ vitesse
        </div>
        <p>
          Comme toujours, la vitesse porte une unité : des mètres <em>par minute</em>, ou des kilomètres{' '}
          <em>par heure</em>. Les deux décrivent la même allure, écrite autrement.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Distance connue', `${d1} m`],
          ['Durée correspondante', `${exo.minutes} min`],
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
            La vitesse est de {exo.vitesse} m par minute, soit {ecrire(kmh)} km/h ; en{' '}
            {exo.minutesBis} minutes on parcourt {d2} m, et {d3} m demandent {exo.minutesInverse} minutes.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Passer par une minute.</strong> {d1} m en {exo.minutes} minutes, donc en une minute :{' '}
              {d1} ÷ {exo.minutes} = <strong>{exo.vitesse} m</strong>. C'est la vitesse, et c'est le
              coefficient de proportionnalité du problème.
            </li>
            <li>
              <strong>Prévoir une distance.</strong> On multiplie la durée par la vitesse :{' '}
              {exo.minutesBis} × {exo.vitesse} = <strong>{d2} m</strong>, soit {ecrire(kmBis)} km.
            </li>
            <li>
              <strong>Retrouver une durée.</strong> Cette fois on divise : {d3} ÷ {exo.vitesse} ={' '}
              <strong>{exo.minutesInverse} minutes</strong>. Distance et durée se répondent dans les deux sens,
              avec la même vitesse.
            </li>
            <li>
              <strong>Convertir en km/h.</strong> En une heure, il y a 60 minutes, donc on parcourt{' '}
              {exo.vitesse} × 60 = {metresParHeure} m. Et {metresParHeure} m font{' '}
              {metresParHeure} ÷ 1 000 = <strong>{ecrire(kmh)} km</strong>. La vitesse est donc de{' '}
              {ecrire(kmh)} km/h.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Vérifie le sens avant de calculer : une durée plus longue donne une distance plus grande, jamais
              l'inverse.
            </li>
            <li>
              Ne mélange pas les unités de temps. Si la vitesse est en mètres par minute, la durée doit être en
              minutes — et une durée donnée en heures doit d'abord être convertie.
            </li>
            <li>
              Pour passer des m/min aux km/h : <strong>× 60</strong> pour une heure, puis{' '}
              <strong>÷ 1 000</strong> pour des kilomètres. L'ordre n'a pas d'importance, mais les deux étapes
              sont nécessaires.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
