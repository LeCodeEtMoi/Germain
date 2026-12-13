import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, entier, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, frac, fractionPropre, texF, type Fraction } from './_commun.ts';

/**
 * Exercice : fractions égales.
 *
 *   Une fraction ne change pas de valeur si l'on multiplie (ou si l'on divise)
 *   son numérateur ET son dénominateur par le même nombre non nul.
 *
 *   Q1 compléter vers le haut · Q2 compléter vers le bas · Q3 retrouver le
 *   facteur · Q4 reconnaître la fraction égale parmi quatre.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Question 1 : base = cible/?, on cherche le numérateur manquant. */
  base: Fraction;
  facteur: number;
  /** Question 2 : grande = ?/petitDen, on cherche le numérateur après simplification. */
  grande: Fraction;
  diviseur: number;
  /** Question 4 : une fraction et trois leurres. */
  modele: Fraction;
  leurres: Fraction[];
};

export function genererExercice(): Exercice {
  const base = fractionPropre(true, [3, 4, 5, 6, 8]);
  const facteur = entier(2, 7);

  const reduite = fractionPropre(true, [3, 4, 5, 6]);
  const diviseur = entier(2, 6);
  const grande = frac(reduite.num * diviseur, reduite.den * diviseur);

  const modele = fractionPropre(true, [3, 4, 5, 6, 8]);

  // Trois leurres : on casse volontairement la règle d'une manière différente à chaque fois.
  const k = entier(2, 5);
  const leurres = [
    frac(modele.num + k, modele.den + k), // on ajoute au lieu de multiplier
    frac(modele.num * k, modele.den), // on n'a multiplié que le numérateur
    frac(modele.num, modele.den * k), // on n'a multiplié que le dénominateur
  ];

  return { base, facteur, grande, diviseur, modele, leurres };
}

export const numerateurManquant = (exo: Exercice) => exo.base.num * exo.facteur;
export const denominateurCible = (exo: Exercice) => exo.base.den * exo.facteur;
export const numerateurReduit = (exo: Exercice) => exo.grande.num / exo.diviseur;
export const denominateurReduit = (exo: Exercice) => exo.grande.den / exo.diviseur;
export const bonneEgale = (exo: Exercice): Fraction => frac(exo.modele.num * 3, exo.modele.den * 3);

export const questions = (exo: Exercice): Question[] => {
  const bonne = bonneEgale(exo);
  const propositions = melanger([bonne, ...exo.leurres]);
  return [
    {
      type: 'nombre',
      id: 'versLeHaut',
      libelle: (
        <>
          Complète :{' '}
          <MathTex tex={`${texF(exo.base)} = \\dfrac{\\square}{${denominateurCible(exo)}}`} />
        </>
      ),
      attendu: numerateurManquant(exo),
      placeholder: 'Ex : 15',
      aide: 'Le nombre qui remplace le carré.',
    },
    {
      type: 'nombre',
      id: 'versLeBas',
      libelle: (
        <>
          Complète :{' '}
          <MathTex tex={`${texF(exo.grande)} = \\dfrac{\\square}{${denominateurReduit(exo)}}`} />
        </>
      ),
      attendu: numerateurReduit(exo),
      placeholder: 'Ex : 3',
      aide: 'Le nombre qui remplace le carré.',
    },
    {
      type: 'nombre',
      id: 'facteur',
      libelle: (
        <>
          Dans la première égalité, par quel nombre a-t-on multiplié le numérateur et le dénominateur ?
        </>
      ),
      attendu: exo.facteur,
      placeholder: 'Ex : 5',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'egale',
      libelle: (
        <>
          Laquelle de ces fractions est égale à <MathTex tex={texF(exo.modele)} /> ?
        </>
      ),
      attendu: `${bonne.num}/${bonne.den}`,
      enLigne: true,
      options: propositions.map((f) => ({
        valeur: `${f.num}/${f.den}`,
        contenu: <MathTex tex={texF(f)} />,
      })),
    },
  ];
};

/* ===== Affichage ===== */

export default function FractionsEgales() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const haut = numerateurManquant(exo);
  const cible = denominateurCible(exo);
  const basNum = numerateurReduit(exo);
  const basDen = denominateurReduit(exo);
  const bonne = bonneEgale(exo);
  const mauvaise = exo.leurres[0];

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Deux fractions peuvent s'écrire différemment et désigner le même nombre. Une fraction ne change pas de
          valeur si l'on multiplie — ou si l'on divise — <strong>le numérateur et le dénominateur par un même
          nombre</strong>, différent de zéro.
        </p>
        <div className="exercice-formule">
          <MathTex tex={'\\dfrac{2}{3} = \\dfrac{2 \\times 4}{3 \\times 4} = \\dfrac{8}{12}'} />
        </div>
        <p>
          Multiplier s'appelle <em>amplifier</em>, diviser s'appelle <em>simplifier</em>. Dans les deux cas, la
          part de l'unité reste exactement la même : on a seulement coupé les parts plus finement, ou regroupé
          les parts par paquets.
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
            <MathTex tex={`${texF(exo.base)} = \\dfrac{${haut}}{${cible}}`} /> et{' '}
            <MathTex tex={`${texF(exo.grande)} = \\dfrac{${basNum}}{${basDen}}`} />.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Amplifier (question 1).</strong> On regarde d'abord les dénominateurs : {exo.base.den} est
              devenu {cible}, donc on a multiplié par {cible} ÷ {exo.base.den} ={' '}
              <strong>{exo.facteur}</strong>. Il faut faire la même chose en haut : {exo.base.num} ×{' '}
              {exo.facteur} = <strong>{haut}</strong>.
              <div className="exercice-formule">
                <MathTex
                  tex={`${texF(exo.base)} = \\dfrac{${exo.base.num} \\times ${exo.facteur}}{${exo.base.den} \\times ${exo.facteur}} = \\dfrac{${haut}}{${cible}}`}
                />
              </div>
            </li>
            <li>
              <strong>Simplifier (question 2).</strong> Cette fois le dénominateur diminue : {exo.grande.den}{' '}
              devient {basDen}, donc on a divisé par {exo.diviseur}. En haut aussi : {exo.grande.num} ÷{' '}
              {exo.diviseur} = <strong>{basNum}</strong>.
            </li>
            <li>
              <strong>Retrouver le facteur.</strong> Il se lit indifféremment en haut ou en bas, et c'est une
              vérification gratuite : {cible} ÷ {exo.base.den} = {exo.facteur} et {haut} ÷ {exo.base.num} ={' '}
              {exo.facteur}. Si les deux quotients ne coïncidaient pas, l'égalité serait fausse.
            </li>
            <li>
              <strong>Reconnaître la fraction égale.</strong> <MathTex tex={texF(bonne)} /> s'obtient en
              multipliant les deux termes de <MathTex tex={texF(exo.modele)} /> par 3. En revanche{' '}
              <MathTex tex={texF(mauvaise)} /> ne convient pas : on y a <em>ajouté</em> le même nombre en haut et
              en bas, ce qui change la valeur.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Ce qu'on fait en haut, on le fait en bas — et c'est une{' '}
              <strong>multiplication ou une division</strong>, jamais une addition.{' '}
              <MathTex tex={`${texF(exo.modele)} \\ne ${texF(mauvaise)}`} />.
            </li>
            <li>
              Commence par le terme dont tu connais les deux valeurs : il te donne le facteur, que tu appliques
              ensuite à l'autre.
            </li>
            <li>
              Pour contrôler une égalité de fractions, compare les produits en croix : {exo.modele.num} ×{' '}
              {bonne.den} = {exo.modele.num * bonne.den} et {bonne.num} × {exo.modele.den} ={' '}
              {bonne.num * exo.modele.den}. Égaux, donc les fractions le sont.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
