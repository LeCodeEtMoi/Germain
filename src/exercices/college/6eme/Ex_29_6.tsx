import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import {
  MathTex,
  ecrire,
  frac,
  texF,
  verifierDecimal,
  verifierFractionValeur,
  versDecimal,
  type Fraction,
} from './_commun.ts';

/**
 * Exercice : la fraction comme quotient.
 *
 *   a/b est le nombre qui, multiplié par b, donne a. C'est le sens le plus
 *   utile de la fraction, et celui qui fait le pont avec la division : le
 *   partage de 3 gâteaux entre 4 personnes donne 3/4 de gâteau chacune.
 *
 *   Quand le quotient a une écriture décimale exacte, on la demande aussi.
 */

/* ===== Logique ===== */

const PARTAGES = [
  { objet: 'tablettes de chocolat', qui: 'amis', unite: 'tablette' },
  { objet: 'pizzas', qui: 'convives', unite: 'pizza' },
  { objet: 'gâteaux', qui: 'enfants', unite: 'gâteau' },
  { objet: 'mètres de ruban', qui: 'groupes', unite: 'mètre' },
];

/** Des dénominateurs qui donnent toujours une écriture décimale exacte. */
const DENOMINATEURS_DECIMAUX = [2, 4, 5, 8, 10, 20, 25] as const;

export type Exercice = {
  /** Partage de `objets` entre `personnes`, avec objets < personnes. */
  objets: number;
  personnes: number;
  /** Une fraction à écrire en décimal. */
  decimale: Fraction;
  /** Une division qui tombe juste. */
  dividende: number;
  diviseur: number;
  /** Le « nombre qui multiplié par b donne a ». */
  cible: Fraction;
  partage: (typeof PARTAGES)[number];
};

export function genererExercice(): Exercice {
  const personnes = entier(3, 9);
  const objets = entier(2, personnes - 1);

  const den = choisir(DENOMINATEURS_DECIMAUX);
  const decimale = frac(entier(1, den * 3), den);

  const diviseur = entier(3, 12);
  const dividende = diviseur * entier(3, 15);

  const denCible = choisir([3, 4, 6, 7, 8, 9]);
  const cible = frac(entier(denCible + 1, denCible * 4), denCible);

  return { objets, personnes, decimale, dividende, diviseur, cible, partage: choisir(PARTAGES) };
}

export const partChacun = (exo: Exercice): Fraction => frac(exo.objets, exo.personnes);
export const ecritureDecimale = (exo: Exercice) => versDecimal(exo.decimale)!;
export const quotientEntier = (exo: Exercice) => exo.dividende / exo.diviseur;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'partage',
    libelle: (
      <>
        On partage équitablement {exo.objets} {exo.partage.objet} entre {exo.personnes} {exo.partage.qui}. Quelle
        fraction de {exo.partage.unite} chaque personne reçoit-elle ?
      </>
    ),
    verifier: verifierFractionValeur(partChacun(exo)),
    placeholder: 'Ex : 3/4',
    aide: 'Une fraction, avec une barre.',
  },
  {
    type: 'expression',
    id: 'decimale',
    libelle: (
      <>
        Écris <MathTex tex={texF(exo.decimale)} /> en écriture décimale.
      </>
    ),
    verifier: verifierDecimal(ecritureDecimale(exo)),
    placeholder: 'Ex : 1,75',
    aide: 'Un nombre décimal, avec une virgule si besoin.',
  },
  {
    type: 'nombre',
    id: 'quotient',
    libelle: (
      <>
        Combien vaut <MathTex tex={`\\dfrac{${exo.dividende}}{${exo.diviseur}}`} /> ?
      </>
    ),
    attendu: quotientEntier(exo),
    placeholder: 'Ex : 7',
    aide: 'Ici la division tombe juste : la réponse est un entier.',
  },
  {
    type: 'expression',
    id: 'cible',
    libelle: (
      <>
        Quel nombre faut-il multiplier par <strong>{exo.cible.den}</strong> pour obtenir{' '}
        <strong>{exo.cible.num}</strong> ?
      </>
    ),
    verifier: verifierFractionValeur(exo.cible),
    placeholder: 'Ex : 7/4',
    aide: 'Une fraction, avec une barre.',
  },
];

/* ===== Affichage ===== */

export default function FractionEtDivision() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const part = partChacun(exo);
  const ecritDec = ecritureDecimale(exo);
  const q = quotientEntier(exo);
  const den = exo.decimale.den;
  const facteur = den === 2 ? 5 : den === 4 ? 25 : den === 5 ? 2 : den === 8 ? 125 : den === 20 ? 5 : den === 25 ? 4 : 1;
  const nouveauDen = den * facteur;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Une fraction est avant tout le résultat d'une division. Écrire{' '}
          <MathTex tex={'\\dfrac{a}{b}'} />, c'est désigner{' '}
          <strong>le nombre qui, multiplié par b, donne a</strong>. C'est pourquoi la barre de fraction et le
          signe ÷ disent la même chose.
        </p>
        <div className="exercice-formule">
          <MathTex tex={'\\dfrac{3}{4} \\times 4 = 3'} /> — partager 3 gâteaux entre 4, c'est donner{' '}
          <MathTex tex={'\\dfrac{3}{4}'} /> de gâteau à chacun
        </div>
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
            Chacun reçoit {part.num}/{part.den} de {exo.partage.unite}, {exo.decimale.num}/{exo.decimale.den} ={' '}
            {ecrire(ecritDec)}, et {exo.dividende}/{exo.diviseur} = {q}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le partage.</strong> {exo.objets} {exo.partage.objet} pour {exo.personnes}{' '}
              {exo.partage.qui} : chacun reçoit <MathTex tex={texF(part)} /> de {exo.partage.unite}. On peut le
              vérifier : si chacun en reçoit <MathTex tex={texF(part)} />, les {exo.personnes} personnes
              reçoivent en tout <MathTex tex={`${texF(part)} \\times ${exo.personnes} = ${exo.objets}`} />, et
              tout est distribué.
            </li>
            <li>
              <strong>L'écriture décimale.</strong> Il suffit d'amener le dénominateur à 10, 100 ou 1 000.
              {facteur > 1 ? (
                <>
                  {' '}
                  Ici on multiplie les deux termes par {facteur} :{' '}
                  <MathTex
                    tex={`${texF(exo.decimale)} = \\dfrac{${exo.decimale.num} \\times ${facteur}}{${den} \\times ${facteur}} = \\dfrac{${exo.decimale.num * facteur}}{${nouveauDen}} = ${ecrire(ecritDec).replace(',', '{,}')}`}
                  />
                </>
              ) : (
                <>
                  {' '}
                  Le dénominateur est déjà {den}, donc on lit directement{' '}
                  <MathTex tex={ecrire(ecritDec).replace(',', '{,}')} />.
                </>
              )}
            </li>
            <li>
              <strong>Une division qui tombe juste.</strong> {exo.dividende} = {exo.diviseur} × {q}, donc{' '}
              <MathTex tex={`\\dfrac{${exo.dividende}}{${exo.diviseur}} = ${q}`} />. Une fraction peut très bien
              être un nombre entier : cela arrive dès que le numérateur est un multiple du dénominateur.
            </li>
            <li>
              <strong>Le nombre cherché.</strong> On cherche le nombre qui, multiplié par {exo.cible.den}, donne{' '}
              {exo.cible.num}. Par définition, c'est <MathTex tex={texF(exo.cible)} />. Vérification :{' '}
              <MathTex tex={`${texF(exo.cible)} \\times ${exo.cible.den} = ${exo.cible.num}`} />.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Le numérateur est ce qu'on <strong>partage</strong>, le dénominateur est le nombre de{' '}
              <strong>parts</strong>. Partager 3 entre 4 donne <MathTex tex={'\\dfrac{3}{4}'} />, pas{' '}
              <MathTex tex={'\\dfrac{4}{3}'} />.
            </li>
            <li>
              Toutes les fractions n'ont pas d'écriture décimale exacte :{' '}
              <MathTex tex={'\\dfrac{1}{3}'} /> n'en a pas. Cela ne l'empêche pas d'être un nombre parfaitement
              défini.
            </li>
            <li>
              Pour obtenir l'écriture décimale, cherche à transformer le dénominateur en 10, 100 ou 1 000 plutôt
              que de poser la division : c'est plus rapide et sans erreur d'arrondi.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
