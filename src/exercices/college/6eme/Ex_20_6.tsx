import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { ajouter, dec, ecrire, multiplierParEntier, soustraire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : un problème en plusieurs étapes.
 *
 *   Les quatre opérations se suivent, et chaque réponse sert à la suivante :
 *     multiplication → addition → soustraction → division euclidienne.
 *
 *   Tous les montants sont manipulés en centimes (donc en entiers) : aucune
 *   erreur d'arrondi n'est possible.
 */

/* ===== Logique ===== */

const PROJETS = [
  { club: "l'association sportive", gros: 'ballons', unGros: 'un ballon', petit: 'cordes à sauter', unPetit: 'une corde à sauter' },
  { club: 'le club de théâtre', gros: 'projecteurs', unGros: 'un projecteur', petit: 'masques', unPetit: 'un masque' },
  { club: 'le club de sciences', gros: 'loupes', unGros: 'une loupe', petit: 'carnets', unPetit: 'un carnet' },
  { club: 'le foyer du collège', gros: 'jeux de société', unGros: 'un jeu de société', petit: 'jeux de cartes', unPetit: 'un jeu de cartes' },
];

export type Exercice = {
  prixGros: Decimal;
  nbGros: number;
  livraison: Decimal;
  /** Un nombre entier d'euros. */
  budget: number;
  prixPetit: Decimal;
  projet: (typeof PROJETS)[number];
};

export function genererExercice(): Exercice {
  const prixGros = dec(entier(350, 1250), 2);
  const nbGros = entier(6, 18);
  const livraison = dec(entier(450, 1500), 2);

  // Les achats, en centimes, puis un budget entier confortablement au-dessus.
  const depenseCentimes = prixGros.chiffres * nbGros + livraison.chiffres;
  const budget = Math.ceil(depenseCentimes / 100) + entier(20, 90);

  return {
    prixGros,
    nbGros,
    livraison,
    budget,
    prixPetit: dec(entier(250, 890), 2),
    projet: choisir(PROJETS),
  };
}

export const prixDesGros = (exo: Exercice) => multiplierParEntier(exo.prixGros, exo.nbGros);
export const depense = (exo: Exercice) => ajouter(prixDesGros(exo), exo.livraison);
export const reste = (exo: Exercice) => soustraire(dec(exo.budget * 100, 2), depense(exo));
export const nbPetits = (exo: Exercice) => Math.floor(reste(exo).chiffres / exo.prixPetit.chiffres);
export const resteApres = (exo: Exercice) =>
  soustraire(reste(exo), multiplierParEntier(exo.prixPetit, nbPetits(exo)));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'gros',
    libelle: (
      <>
        Combien coûtent les {exo.nbGros} {exo.projet.gros} ?
      </>
    ),
    verifier: verifierDecimal(prixDesGros(exo)),
    placeholder: 'Ex : 84,50',
    aide: 'Le montant en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'depense',
    libelle: <>Quel est le montant total de la commande, livraison comprise ?</>,
    verifier: verifierDecimal(depense(exo)),
    placeholder: 'Ex : 92,30',
    aide: 'Le montant en euros, sans écrire l’unité.',
  },
  {
    type: 'expression',
    id: 'reste',
    libelle: <>Combien reste-t-il sur le budget après cette commande ?</>,
    verifier: verifierDecimal(reste(exo)),
    placeholder: 'Ex : 47,70',
    aide: 'Le montant en euros, sans écrire l’unité.',
  },
  {
    type: 'nombre',
    id: 'petits',
    libelle: (
      <>
        Avec ce qui reste, combien de {exo.projet.petit} à {ecrire(exo.prixPetit)} € peut-on acheter au maximum ?
      </>
    ),
    attendu: nbPetits(exo),
    placeholder: 'Ex : 9',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

export default function ProblemeQuatreOperations() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const pg = prixDesGros(exo);
  const d = depense(exo);
  const r = reste(exo);
  const n = nbPetits(exo);
  const ra = resteApres(exo);
  const coutPetits = multiplierParEntier(exo.prixPetit, n);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Au collège, {exo.projet.club} dispose d'un budget de <strong>{exo.budget} €</strong> pour renouveler son
          matériel. La commande porte sur {exo.nbGros} {exo.projet.gros}, auxquels s'ajoutent des frais de
          livraison.
        </p>
        <p>
          Réponds aux quatre questions dans l'ordre : chaque réponse sert à la suivante.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Budget', `${exo.budget} €`],
          [`Prix pour ${exo.projet.unGros}`, `${ecrire(exo.prixGros)} €`],
          ['Quantité commandée', String(exo.nbGros)],
          ['Frais de livraison', `${ecrire(exo.livraison)} €`],
          [`Prix pour ${exo.projet.unPetit}`, `${ecrire(exo.prixPetit)} €`],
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
            La commande coûte {ecrire(d)} €, il reste {ecrire(r)} €, de quoi acheter {n} {exo.projet.petit}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Étape 1 — une multiplication.</strong> {exo.nbGros} articles à {ecrire(exo.prixGros)} € :{' '}
              {ecrire(exo.prixGros)} × {exo.nbGros} = <strong>{ecrire(pg)} €</strong>. (Sans virgule :{' '}
              {exo.prixGros.chiffres} × {exo.nbGros} = {exo.prixGros.chiffres * exo.nbGros}, puis on replace les
              2 décimales.)
            </li>
            <li>
              <strong>Étape 2 — une addition.</strong> On ajoute la livraison : {ecrire(pg)} +{' '}
              {ecrire(exo.livraison)} = <strong>{ecrire(d)} €</strong>. Les virgules doivent être alignées.
            </li>
            <li>
              <strong>Étape 3 — une soustraction.</strong> On retire la dépense du budget :{' '}
              {exo.budget} − {ecrire(d)} = <strong>{ecrire(r)} €</strong>.
            </li>
            <li>
              <strong>Étape 4 — une division euclidienne.</strong> On cherche combien de fois{' '}
              {ecrire(exo.prixPetit)} € tient dans {ecrire(r)} €. En centimes : {r.chiffres} ÷{' '}
              {exo.prixPetit.chiffres} donne {n}, car {exo.prixPetit.chiffres} × {n} ={' '}
              {exo.prixPetit.chiffres * n} et {exo.prixPetit.chiffres} × {n + 1} ={' '}
              {exo.prixPetit.chiffres * (n + 1)}, qui dépasse. On peut donc en acheter <strong>{n}</strong>, pour{' '}
              {ecrire(coutPetits)} €, et il restera {ecrire(ra)} €.
            </li>
            <li>
              <strong>Le contrôle final.</strong> {ecrire(d)} + {ecrire(coutPetits)} + {ecrire(ra)} ={' '}
              {exo.budget} €. Toutes les étapes se recollent : le budget est entièrement retrouvé.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Dans un problème à plusieurs étapes, écris une ligne de calcul par question, avec une phrase de
              réponse. Si tu enchaînes tout dans un seul calcul, une erreur devient impossible à retrouver.
            </li>
            <li>
              Ici le reste ne permet pas d'acheter un article de plus : la bonne réponse est le{' '}
              <strong>quotient</strong>, pas le quotient augmenté de 1. On ne peut pas acheter un demi-article.
            </li>
            <li>
              Pense à convertir mentalement les euros en centimes quand les divisions se compliquent : on
              retrouve des nombres entiers, donc une division euclidienne ordinaire.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
