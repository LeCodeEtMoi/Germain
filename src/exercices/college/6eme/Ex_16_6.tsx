import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { divisionEuclidienne } from './_commun.ts';

/**
 * Exercice : choisir quoi faire du reste.
 *
 *   C'est le vrai enjeu de la division euclidienne en Sixième : le calcul est
 *   le même, mais la réponse au problème dépend de la question posée.
 *     - « combien faut-il de cars ? »       → quotient + 1 (le reste voyage aussi)
 *     - « combien de paquets complets ? »   → quotient     (le reste ne compte pas)
 *     - « combien en reste-t-il ? »         → reste
 */

/* ===== Logique ===== */

const SORTIES = [
  { lieu: 'au musée', vehicule: 'car', vehicules: 'cars' },
  { lieu: 'à la piscine', vehicule: 'minibus', vehicules: 'minibus' },
  { lieu: 'au théâtre', vehicule: 'car', vehicules: 'cars' },
  { lieu: 'au planétarium', vehicule: 'autocar', vehicules: 'autocars' },
];

const PARTAGES = [
  { objets: 'billes', unObjet: 'bille', distribues: 'distribuées', qui: 'joueuses et joueurs' },
  { objets: 'cartes', unObjet: 'carte', distribues: 'distribuées', qui: 'joueuses et joueurs' },
  { objets: 'crayons', unObjet: 'crayon', distribues: 'distribués', qui: 'élèves' },
  { objets: 'autocollants', unObjet: 'autocollant', distribues: 'distribués', qui: 'élèves' },
];

export type Exercice = {
  personnes: number;
  parVehicule: number;
  objets: number;
  parts: number;
  sortie: (typeof SORTIES)[number];
  partage: (typeof PARTAGES)[number];
};

export function genererExercice(): Exercice {
  // Un reste non nul, sinon la question « combien de cars » n'a plus d'intérêt.
  let personnes = 0;
  let parVehicule = 0;
  do {
    parVehicule = choisir([22, 25, 30, 35, 40, 45]);
    personnes = entier(parVehicule * 2 + 3, parVehicule * 6);
  } while (personnes % parVehicule === 0);

  let objets = 0;
  let parts = 0;
  do {
    parts = entier(4, 12);
    objets = entier(parts * 5, parts * 30);
  } while (objets % parts === 0);

  return { personnes, parVehicule, objets, parts, sortie: choisir(SORTIES), partage: choisir(PARTAGES) };
}

export const divisionVehicules = (exo: Exercice) => divisionEuclidienne(exo.personnes, exo.parVehicule);
export const divisionPartage = (exo: Exercice) => divisionEuclidienne(exo.objets, exo.parts);
export const vehiculesNecessaires = (exo: Exercice) => divisionVehicules(exo).quotient + 1;
export const placesLibres = (exo: Exercice) => exo.parVehicule - divisionVehicules(exo).reste;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'vehicules',
    libelle: (
      <>
        Une classe part {exo.sortie.lieu} : {exo.personnes} personnes au total, et chaque{' '}
        {exo.sortie.vehicule} compte {exo.parVehicule} places. Combien faut-il de {exo.sortie.vehicules} au
        minimum ?
      </>
    ),
    attendu: vehiculesNecessaires(exo),
    placeholder: 'Ex : 4',
    aide: 'Un nombre entier de véhicules.',
  },
  {
    type: 'nombre',
    id: 'libres',
    libelle: <>Combien de places resteront libres dans le dernier {exo.sortie.vehicule} ?</>,
    attendu: placesLibres(exo),
    placeholder: 'Ex : 12',
    aide: 'Un nombre entier de places.',
  },
  {
    type: 'nombre',
    id: 'chacun',
    libelle: (
      <>
        On partage équitablement {exo.objets} {exo.partage.objets} entre {exo.parts} {exo.partage.qui}. Combien
        chaque personne en reçoit-elle ?
      </>
    ),
    attendu: divisionPartage(exo).quotient,
    placeholder: 'Ex : 17',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'restant',
    libelle: <>Combien de {exo.partage.objets} n'ont pas pu être {exo.partage.distribues} ?</>,
    attendu: divisionPartage(exo).reste,
    placeholder: 'Ex : 3',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

export default function ProblemesDivisionEuclidienne() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const dv = divisionVehicules(exo);
  const dp = divisionPartage(exo);
  const cars = vehiculesNecessaires(exo);
  const libres = placesLibres(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans un problème, la division euclidienne donne toujours deux nombres : un quotient et un reste. Mais la
          réponse à écrire dépend de la question. Avant de répondre, demande-toi{' '}
          <strong>ce que devient le reste</strong> : voyage-t-il quand même, ou reste-t-il de côté ?
        </p>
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
            Il faut {cars} {exo.sortie.vehicules}, dont le dernier aura {libres} places libres ; et chaque
            personne reçoit {dp.quotient} {exo.partage.objets}, il en reste {dp.reste}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La division de départ (transport).</strong> {exo.personnes} ÷ {exo.parVehicule} donne un
              quotient de {dv.quotient} et un reste de {dv.reste}, car {exo.parVehicule} × {dv.quotient} ={' '}
              {exo.parVehicule * dv.quotient}, puis {exo.personnes} − {exo.parVehicule * dv.quotient} ={' '}
              {dv.reste}.
            </li>
            <li>
              <strong>Le nombre de {exo.sortie.vehicules}.</strong> {dv.quotient} {exo.sortie.vehicules} sont
              pleins, mais il reste {dv.reste} personnes : elles doivent monter quelque part. Il faut donc un{' '}
              {exo.sortie.vehicule} de plus, soit {dv.quotient} + 1 = <strong>{cars}</strong>.
            </li>
            <li>
              <strong>Les places libres.</strong> Le dernier {exo.sortie.vehicule} transporte {dv.reste}{' '}
              personnes sur {exo.parVehicule} places. Il reste donc {exo.parVehicule} − {dv.reste} ={' '}
              <strong>{libres}</strong> places libres.
            </li>
            <li>
              <strong>Le partage.</strong> {exo.objets} ÷ {exo.parts} : quotient {dp.quotient}, reste{' '}
              {dp.reste}. Ici on ne peut pas couper un {exo.partage.unObjet} en morceaux, donc chaque personne en
              reçoit <strong>{dp.quotient}</strong> et il en reste <strong>{dp.reste}</strong> à mettre de côté.
            </li>
            <li>
              <strong>Le contrôle.</strong> {exo.parts} × {dp.quotient} + {dp.reste} ={' '}
              {exo.parts * dp.quotient} + {dp.reste} = {exo.objets}. Tout est retrouvé.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Le calcul est toujours le même, c'est la <strong>lecture du reste</strong> qui change. « Combien
              faut-il de… » demande presque toujours un véhicule, une boîte ou une page{' '}
              <em>de plus</em>.
            </li>
            <li>
              Pour les places libres, ne soustrais pas le reste du total de personnes : soustrais-le du nombre de
              places d'un seul véhicule.
            </li>
            <li>
              Vérifie ta réponse en la relisant à voix haute dans la phrase du problème. « Il faut{' '}
              {dv.quotient} {exo.sortie.vehicules} » laisserait {dv.reste} personnes sur le trottoir : c'est le
              signe que la réponse est fausse.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
