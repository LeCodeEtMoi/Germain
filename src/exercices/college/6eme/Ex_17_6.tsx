import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, melanger, useTirage, type Question } from './_commun.ts';
import { calculDeuxProduits, calculParentheses, calculPrioriteSimple, type Calcul } from './_commun.ts';

/**
 * Exercice : priorités opératoires.
 *
 *   Trois formes, dans l'ordre de difficulté :
 *     a + b × c        → la multiplication d'abord
 *     (a + b) × c      → les parenthèses d'abord
 *     a × b − c × d    → les deux produits, puis la soustraction
 *
 *   La dernière question demande de NOMMER l'opération prioritaire, sans
 *   calculer : c'est ce qui distingue la règle apprise du calcul réussi par
 *   hasard.
 */

/* ===== Logique ===== */

export type Exercice = {
  simple: Calcul;
  parentheses: Calcul;
  produits: Calcul;
};

export function genererExercice(): Exercice {
  return {
    simple: calculPrioriteSimple(),
    parentheses: calculParentheses(),
    produits: calculDeuxProduits(),
  };
}

export const questions = (exo: Exercice): Question[] => {
  const mots = exo.simple.texte.split(' ');
  const premiere = `${mots[2]} × ${mots[4]}`;
  // Les deux leurres sont des additions ; on les dédoublonne au cas où b = c.
  const leurres = [...new Set([`${mots[0]} + ${mots[2]}`, `${mots[0]} + ${mots[4]}`])];
  return [
    {
      type: 'nombre',
      id: 'simple',
      libelle: <>Calcule <strong>{exo.simple.texte}</strong>.</>,
      attendu: exo.simple.resultat,
      placeholder: 'Ex : 31',
      aide: 'Le résultat seul.',
    },
    {
      type: 'nombre',
      id: 'parentheses',
      libelle: <>Calcule <strong>{exo.parentheses.texte}</strong>.</>,
      attendu: exo.parentheses.resultat,
      placeholder: 'Ex : 56',
      aide: 'Le résultat seul.',
    },
    {
      type: 'nombre',
      id: 'produits',
      libelle: <>Calcule <strong>{exo.produits.texte}</strong>.</>,
      attendu: exo.produits.resultat,
      placeholder: 'Ex : 24',
      aide: 'Le résultat seul.',
    },
    {
      type: 'choix',
      id: 'ordre',
      libelle: (
        <>
          Dans le calcul <strong>{exo.simple.texte}</strong>, quelle opération effectue-t-on en premier ?
        </>
      ),
      attendu: premiere,
      options: melanger([premiere, ...leurres]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

/** Les étapes d'un calcul, les unes sous les autres. */
function Etapes({ calcul }: { calcul: Calcul }) {
  return (
    <pre className="exercice-code">
      {[`${calcul.texte}`, ...calcul.etapes.map((e) => `  ${e}`)].join('\n')}
    </pre>
  );
}

export default function PrioritesOperatoires() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const mots = exo.simple.texte.split(' ');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans un calcul qui mélange plusieurs opérations, on ne lit pas simplement de gauche à droite. L'ordre est
          toujours le même :
        </p>
        <div className="exercice-formule">
          1. ce qui est entre parenthèses · 2. les multiplications et les divisions · 3. les additions et les
          soustractions
        </div>
        <p>
          Ainsi 2 + 3 × 4 vaut 14, et non 20 : on calcule 3 × 4 = 12 avant d'ajouter 2.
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
            {exo.simple.texte} = {exo.simple.resultat}, {exo.parentheses.texte} = {exo.parentheses.resultat} et{' '}
            {exo.produits.texte} = {exo.produits.resultat}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La multiplication passe devant l'addition.</strong>
              <Etapes calcul={exo.simple} />
              Si l'on avait calculé {mots[0]} + {mots[2]} d'abord, on aurait trouvé{' '}
              {(Number(mots[0]) + Number(mots[2])) * Number(mots[4])} : c'est l'erreur classique.
            </li>
            <li>
              <strong>Les parenthèses passent devant tout.</strong>
              <Etapes calcul={exo.parentheses} />
              Les parenthèses sont là justement pour forcer l'addition à se faire en premier.
            </li>
            <li>
              <strong>Deux produits, puis la soustraction.</strong> On calcule les deux multiplications
              séparément, chacune de son côté, et seulement ensuite on soustrait.
              <Etapes calcul={exo.produits} />
            </li>
            <li>
              <strong>Nommer l'opération prioritaire.</strong> Dans {exo.simple.texte}, il n'y a pas de
              parenthèses : c'est donc la multiplication <strong>{mots[2]} × {mots[4]}</strong> qui se fait
              d'abord.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Avant de calculer, <strong>souligne</strong> l'opération prioritaire. Tu réécris ensuite le calcul
              avec son résultat, et tu recommences : une seule opération à la fois.
            </li>
            <li>
              Une multiplication « colle » les deux nombres qui l'entourent : dans {exo.simple.texte}, le{' '}
              {mots[2]} appartient au produit, pas à l'addition.
            </li>
            <li>
              N'écris jamais une suite d'égalités fausses du type « = … = … ». Chaque ligne doit être égale à la
              précédente.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
