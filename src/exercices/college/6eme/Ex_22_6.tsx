import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, enMots, fractionDeQuantite, fractionPropre, frac, quantiteDivisible, texF, type Fraction } from './_commun.ts';

/**
 * Exercice : prendre une fraction d'une quantité.
 *
 *   La méthode visée est « diviser par le dénominateur, multiplier par le
 *   numérateur », dans cet ordre : c'est celle qui reste faisable de tête et
 *   qui évite les grands nombres.
 *
 *   Toutes les quantités sont choisies divisibles par le dénominateur : la
 *   réponse est toujours un entier.
 */

/* ===== Logique ===== */

const GROUPES = [
  { quoi: 'élèves', ou: 'dans le collège', verbe: 'sont demi-pensionnaires' },
  { quoi: 'livres', ou: 'au CDI', verbe: 'sont des romans' },
  { quoi: 'spectateurs', ou: 'dans la salle', verbe: 'ont moins de quinze ans' },
  { quoi: 'places', ou: 'dans le gymnase', verbe: 'sont déjà réservées' },
];

const DUREES = [
  { activite: 'un entraînement', unite: 'minutes' },
  { activite: 'une séance de cinéma', unite: 'minutes' },
  { activite: 'une répétition', unite: 'minutes' },
];

export type Exercice = {
  f: Fraction;
  effectif: number;
  g: Fraction;
  duree: number;
  groupe: (typeof GROUPES)[number];
  activiteDuree: (typeof DUREES)[number];
};

export function genererExercice(): Exercice {
  const f = fractionPropre(true, [3, 4, 5, 6, 8]);
  const g = fractionPropre(true, [3, 4, 5, 6]);
  return {
    f,
    effectif: quantiteDivisible(f, 60, 600),
    g,
    duree: quantiteDivisible(g, 30, 180),
    groupe: choisir(GROUPES),
    activiteDuree: choisir(DUREES),
  };
}

export const part = (exo: Exercice) => fractionDeQuantite(exo.f, exo.effectif);
export const complement = (exo: Exercice) => exo.effectif - part(exo);
export const partDuree = (exo: Exercice) => fractionDeQuantite(exo.g, exo.duree);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'part',
    libelle: (
      <>
        Sur les {exo.effectif} {exo.groupe.quoi} {exo.groupe.ou}, les{' '}
        <MathTex tex={texF(exo.f)} /> {exo.groupe.verbe}. Combien cela fait-il de {exo.groupe.quoi} ?
      </>
    ),
    attendu: part(exo),
    placeholder: 'Ex : 180',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'complement',
    libelle: <>Combien de {exo.groupe.quoi} ne sont pas dans ce cas ?</>,
    attendu: complement(exo),
    placeholder: 'Ex : 60',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'duree',
    libelle: (
      <>
        {exo.activiteDuree.activite.charAt(0).toUpperCase() + exo.activiteDuree.activite.slice(1)} dure{' '}
        {exo.duree} {exo.activiteDuree.unite}. On en a déjà fait les <MathTex tex={texF(exo.g)} />. Combien de{' '}
        {exo.activiteDuree.unite} se sont écoulées ?
      </>
    ),
    attendu: partDuree(exo),
    placeholder: 'Ex : 45',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'methode',
    libelle: (
      <>
        Pour calculer les <MathTex tex={texF(exo.f)} /> d'une quantité, que fait-on ?
      </>
    ),
    attendu: `on divise par ${exo.f.den}, puis on multiplie par ${exo.f.num}`,
    options: melanger([
      `on divise par ${exo.f.den}, puis on multiplie par ${exo.f.num}`,
      `on divise par ${exo.f.num}, puis on multiplie par ${exo.f.den}`,
      `on multiplie par ${exo.f.den}, puis on divise par ${exo.f.num}`,
      `on divise par ${exo.f.num + exo.f.den}`,
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
];

/* ===== Affichage ===== */

export default function FractionDUneQuantite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const unePart = exo.effectif / exo.f.den;
  const total = part(exo);
  const autres = complement(exo);
  const unePartDuree = exo.duree / exo.g.den;
  const ecoule = partDuree(exo);
  const mots = enMots(exo.f);
  const complementaire = frac(exo.f.den - exo.f.num, exo.f.den);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Prendre une fraction d'une quantité, c'est d'abord partager, puis reprendre. On{' '}
          <strong>divise par le dénominateur</strong> pour connaître une part, puis on{' '}
          <strong>multiplie par le numérateur</strong> pour savoir combien de parts on garde.
        </p>
        <div className="exercice-formule">
          Les <MathTex tex={'\\dfrac{3}{4}'} /> de 20 : 20 ÷ 4 = 5, puis 5 × 3 = 15
        </div>
      </Enonce>
      <Donnees
        elements={[
          [`${exo.groupe.quoi.charAt(0).toUpperCase() + exo.groupe.quoi.slice(1)} en tout`, String(exo.effectif)],
          ['Fraction concernée', <MathTex tex={texF(exo.f)} />],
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
            Cela fait {total} {exo.groupe.quoi}, il en reste {autres}, et {ecoule}{' '}
            {exo.activiteDuree.unite} se sont écoulées.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Une part d'abord.</strong> Le dénominateur {exo.f.den} dit que le groupe est partagé en{' '}
              {exo.f.den} parts égales : {exo.effectif} ÷ {exo.f.den} = <strong>{unePart}</strong>. Chaque part
              compte {unePart} {exo.groupe.quoi}.
            </li>
            <li>
              <strong>Puis le nombre de parts.</strong> Le numérateur {exo.f.num} dit qu'on en prend{' '}
              {exo.f.num} : {unePart} × {exo.f.num} = <strong>{total}</strong>
              {mots ? ` — ce sont bien les ${mots} du groupe` : ''}.
            </li>
            <li>
              <strong>Le reste.</strong> Deux chemins mènent au même résultat. Soit on soustrait :{' '}
              {exo.effectif} − {total} = <strong>{autres}</strong>. Soit on prend la fraction complémentaire,{' '}
              <MathTex tex={texF(complementaire)} />, soit {unePart} × {exo.f.den - exo.f.num} = {autres}. Les
              deux doivent donner la même chose : c'est une bonne vérification.
            </li>
            <li>
              <strong>La durée.</strong> Même méthode : {exo.duree} ÷ {exo.g.den} = {unePartDuree}, puis{' '}
              {unePartDuree} × {exo.g.num} = <strong>{ecoule}</strong> {exo.activiteDuree.unite}.
            </li>
            <li>
              <strong>Pourquoi diviser en premier.</strong> On peut aussi multiplier d'abord ({exo.effectif} ×{' '}
              {exo.f.num} = {exo.effectif * exo.f.num}, puis ÷ {exo.f.den} = {total}) : le résultat est le même,
              mais les nombres sont plus gros. Diviser d'abord reste faisable de tête.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Retiens l'ordre : <strong>dénominateur d'abord</strong> (on partage), numérateur ensuite (on
              reprend). Inverser les deux donne un résultat faux dès que la fraction n'est pas un demi.
            </li>
            <li>
              Le résultat doit être <strong>plus petit</strong> que la quantité de départ quand la fraction est
              inférieure à 1. Ici {total} est bien inférieur à {exo.effectif}.
            </li>
            <li>
              Vérifie toujours avec le complément : la part trouvée et le reste doivent redonner le total.{' '}
              {total} + {autres} = {exo.effectif}.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
