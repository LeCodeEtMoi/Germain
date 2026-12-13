import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, useTirage, type Question } from './_commun.ts';
import { MOTS_CLES, MOTS_MOYENS, verifierTexte, versLettre, versNombre } from './_crypto.ts';
import {
  determinantHill,
  hillAppliquer,
  hillChiffrer,
  hillInverse,
  matriceHillAleatoire,
  texSystemeHill,
  type MatriceHill,
} from './_asymetrique.ts';
import { inverseModulaire } from './_arithmetique.ts';

/**
 * Exercice : déchiffrer un message de Hill.
 *
 *   Le cœur du raisonnement est l'inversion du système de congruences. On la
 *   mène comme à la main : combiner les deux lignes pour éliminer une
 *   inconnue fait apparaître le déterminant, qu'on inverse modulo 26.
 *
 *   Le bourrage y est traité explicitement : un message de longueur impaire
 *   reçoit une lettre de remplissage, qu'on retire après coup.
 */

/* ===== Logique ===== */

export type Exercice = {
  m: MatriceHill;
  /** Le mot clair, de longueur paire. */
  mot: string;
  /** Un mot de longueur impaire, complété par la lettre de bourrage. */
  motImpair: string;
  lettreBourrage: string;
};

export function genererExercice(): Exercice {
  const m = matriceHillAleatoire();
  const pairs = [...MOTS_MOYENS, ...MOTS_CLES].filter((x) => x.length % 2 === 0);
  const impairs = [...MOTS_MOYENS, ...MOTS_CLES].filter((x) => x.length % 2 === 1);
  return {
    m,
    mot: choisir(pairs),
    motImpair: choisir(impairs),
    lettreBourrage: choisir(['W', 'X', 'Q']),
  };
}

export const matriceInverse = (exo: Exercice) => hillInverse(exo.m)!;
export const determinant = (exo: Exercice) => determinantHill(exo.m);
export const inverseDuDeterminant = (exo: Exercice) => inverseModulaire(determinant(exo), 26)!;
export const motChiffre = (exo: Exercice) => hillChiffrer(exo.mot, exo.m);
export const motImpairComplete = (exo: Exercice) => exo.motImpair + exo.lettreBourrage;
export const motImpairChiffre = (exo: Exercice) => hillChiffrer(motImpairComplete(exo), exo.m);

export const questions = (exo: Exercice): Question[] => {
  const inv = matriceInverse(exo);
  return [
    {
      type: 'nombre',
      id: 'determinant',
      libelle: (
        <>
          Que vaut le déterminant <MathTex tex={`${exo.m.a} \\times ${exo.m.d} - ${exo.m.b} \\times ${exo.m.c}`} />{' '}
          modulo 26 ?
        </>
      ),
      attendu: determinant(exo),
      placeholder: 'Ex : 23',
      aide: 'Un entier entre 0 et 25.',
    },
    {
      type: 'nombre',
      id: 'inverseDet',
      libelle: <>Quel est l'inverse de ce déterminant dans <MathTex tex="\mathbb{Z}/26\mathbb{Z}" /> ?</>,
      attendu: inverseDuDeterminant(exo),
      placeholder: 'Ex : 17',
      aide: 'Un entier entre 0 et 25.',
    },
    {
      type: 'nombre',
      id: 'coefA',
      libelle: (
        <>
          Le système de déchiffrement s'écrit{' '}
          <MathTex tex="x_1 \equiv \alpha y_1 + \beta y_2 \pmod{26}" />. Que vaut{' '}
          <MathTex tex="\alpha" /> ?
        </>
      ),
      attendu: inv.a,
      placeholder: 'Ex : 16',
      aide: 'Un entier entre 0 et 25.',
    },
    {
      type: 'expression',
      id: 'dechiffrer',
      libelle: (
        <>
          Déchiffre le message <strong>{motChiffre(exo)}</strong>.
        </>
      ),
      verifier: verifierTexte(exo.mot),
      placeholder: 'Ex : THEOREME',
      aide: 'Un mot en lettres, sans espaces.',
    },
    {
      type: 'expression',
      id: 'bourrage',
      libelle: (
        <>
          Le message <strong>{motImpairChiffre(exo)}</strong> a été produit de la même façon, après ajout de la
          lettre de bourrage <strong>{exo.lettreBourrage}</strong> en fin de mot. Quel est le mot d'origine,
          bourrage retiré ?
        </>
      ),
      verifier: verifierTexte(exo.motImpair),
      placeholder: 'Ex : SPIRALE',
      aide: 'Un mot en lettres, sans la lettre de bourrage.',
    },
  ];
};

/* ===== Affichage ===== */

export default function HillDechiffrer() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { m } = exo;
  const det = determinant(exo);
  const invDet = inverseDuDeterminant(exo);
  const inv = matriceInverse(exo);
  const chiffre = motChiffre(exo);
  const blocs = chiffre.match(/.{2}/g) ?? [];
  const chiffreImpair = motImpairChiffre(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Le chiffrement de Hill transforme chaque couple <MathTex tex="(x_1 ; x_2)" /> en{' '}
          <MathTex tex="(y_1 ; y_2)" /> par le système
        </p>
        <div className="exercice-formule">
          <MathTex tex={texSystemeHill(m, 'y', 'x')} />
        </div>
        <p>
          Pour déchiffrer, il faut parcourir ce système à l'envers, c'est-à-dire exprimer{' '}
          <MathTex tex="x_1" /> et <MathTex tex="x_2" /> en fonction de <MathTex tex="y_1" /> et{' '}
          <MathTex tex="y_2" />. Tout repose sur l'inversibilité d'un seul nombre : le déterminant.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            Le déterminant vaut {det}, son inverse {invDet}, et les messages se déchiffrent en {exo.mot} et{' '}
            {exo.motImpair}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le déterminant.</strong> {m.a} × {m.d} − {m.b} × {m.c} = {m.a * m.d - m.b * m.c} ≡{' '}
              <strong>{det}</strong> (mod 26).
            </li>
            <li>
              <strong>Son inverse.</strong> {det} est premier avec 26, donc il est inversible. On cherche le
              nombre qui, multiplié par {det}, donne 1 modulo 26 :{' '}
              <MathTex tex={`${det} \\times ${invDet} = ${det * invDet} = 26 \\times ${(det * invDet - 1) / 26} + 1`} />
              , donc l'inverse est <strong>{invDet}</strong>.
            </li>
            <li>
              <strong>Comment on inverse le système.</strong> Pour isoler <MathTex tex="x_1" />, on combine les
              deux lignes de façon à faire disparaître <MathTex tex="x_2" /> : on multiplie la première par{' '}
              {m.d}, la seconde par {m.b}, puis on soustrait.
              <div className="exercice-formule">
                <MathTex
                  tex={`\\begin{aligned} ${m.d} y_1 - ${m.b} y_2 &\\equiv (${m.a} \\times ${m.d} - ${m.b} \\times ${m.c})\\, x_1 \\\\ &\\equiv ${det}\\, x_1 \\pmod{26} \\end{aligned}`}
                />
              </div>
              Il ne reste plus qu'à multiplier par l'inverse de {det}, c'est-à-dire par {invDet}, pour obtenir{' '}
              <MathTex tex="x_1" /> seul.
            </li>
            <li>
              <strong>Le système de déchiffrement.</strong> En menant le même calcul pour{' '}
              <MathTex tex="x_2" /> :
              <div className="exercice-formule">
                <MathTex tex={texSystemeHill(inv, 'x', 'y')} />
              </div>
              Les coefficients s'obtiennent donc en multipliant {invDet} par {m.d}, −{m.b}, −{m.c} et{' '}
              {m.a}, puis en réduisant modulo 26.
            </li>
            <li>
              <strong>Le déchiffrement.</strong> On applique ce second système à chaque bigramme de{' '}
              {chiffre} :
              <pre className="exercice-code">
                {blocs
                  .map((b) => {
                    const u = versNombre(b[0]);
                    const v = versNombre(b[1]);
                    const [w1, w2] = hillAppliquer(inv, u, v);
                    return `${b}  (${u} ; ${v})  ->  (${w1} ; ${w2})  ->  ${versLettre(w1)}${versLettre(w2)}`;
                  })
                  .join('\n')}
              </pre>
              Soit <strong>{exo.mot}</strong>.
            </li>
            <li>
              <strong>Le bourrage.</strong> {chiffreImpair} se déchiffre en{' '}
              {motImpairComplete(exo)}. Le mot d'origine comptait un nombre impair de lettres : on avait ajouté
              un {exo.lettreBourrage} pour compléter le dernier bigramme. On le retire, et il reste{' '}
              <strong>{exo.motImpair}</strong>.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Le système de déchiffrement n'est <strong>pas</strong> obtenu en échangeant les{' '}
              <MathTex tex="x" /> et les <MathTex tex="y" />. Il faut vraiment résoudre, et le déterminant
              apparaît nécessairement.
            </li>
            <li>
              Attention aux signes : les coefficients croisés changent de signe. Un nombre négatif se ramène
              entre 0 et 25 en ajoutant 26 autant de fois que nécessaire.
            </li>
            <li>
              Vérifie ton système inverse sur un bigramme déjà connu : si tu rechiffres puis déchiffres, tu dois
              retomber sur le couple de départ.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
