import { useState } from 'react';
import { Cadre, Chargement, Donnees, Enonce, Questions, Titre, melanger, useTirage, type Question } from './_commun.ts';
import { divisionAvecReste, type Division } from './_commun.ts';

/**
 * Exercice : division euclidienne d'entiers.
 *
 *   Le point de programme visé est l'égalité a = b × q + r, avec la condition
 *   0 ⩽ r < b, qui est précisément ce que les élèves oublient.
 *
 *   Q1 quotient · Q2 reste · Q3 le plus grand multiple du diviseur qui tient
 *   dans le dividende · Q4 le plus grand reste possible.
 */

/* ===== Logique ===== */

export type Exercice = { division: Division };

export function genererExercice(): Exercice {
  return { division: divisionAvecReste(3, 19) };
}

export const questions = (exo: Exercice): Question[] => {
  const { dividende, diviseur, quotient, reste } = exo.division;
  return [
    {
      type: 'nombre',
      id: 'quotient',
      libelle: <>Quel est le <strong>quotient</strong> de la division euclidienne de {dividende} par {diviseur} ?</>,
      attendu: quotient,
      placeholder: 'Ex : 7',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'reste',
      libelle: <>Quel est le <strong>reste</strong> de cette division ?</>,
      attendu: reste,
      placeholder: 'Ex : 3',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'multiple',
      libelle: (
        <>
          Quel est le plus grand multiple de {diviseur} qui soit inférieur ou égal à {dividende} ?
        </>
      ),
      attendu: diviseur * quotient,
      placeholder: 'Ex : 91',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'maxReste',
      libelle: <>Dans une division euclidienne par {diviseur}, quel est le plus grand reste possible ?</>,
      attendu: String(diviseur - 1),
      enLigne: true,
      options: melanger([diviseur - 1, diviseur, diviseur + 1, 1]).map((n) => ({
        valeur: String(n),
        contenu: <>{n}</>,
      })),
    },
  ];
};

/* ===== Affichage ===== */

export default function DivisionEuclidienne() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { dividende, diviseur, quotient, reste } = exo.division;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Faire la division euclidienne de {dividende} par {diviseur}, c'est chercher combien de fois{' '}
          {diviseur} tient dans {dividende}, et ce qu'il reste ensuite. On obtient deux nombres entiers : le{' '}
          <strong>quotient</strong> et le <strong>reste</strong>.
        </p>
        <div className="exercice-formule">
          dividende = diviseur × quotient + reste, avec 0 ⩽ reste &lt; diviseur
        </div>
      </Enonce>
      <Donnees
        elements={[
          ['Dividende', String(dividende)],
          ['Diviseur', String(diviseur)],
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
            {dividende} = {diviseur} × {quotient} + {reste}, et le reste {reste} est bien plus petit que{' '}
            {diviseur}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le quotient.</strong> On cherche le plus grand nombre de fois que {diviseur} tient dans{' '}
              {dividende}. Comme {diviseur} × {quotient} = {diviseur * quotient} et {diviseur} ×{' '}
              {quotient + 1} = {diviseur * (quotient + 1)}, qui dépasse {dividende}, le quotient est{' '}
              <strong>{quotient}</strong>.
            </li>
            <li>
              <strong>Le reste.</strong> C'est ce qui manque pour aller de {diviseur * quotient} à{' '}
              {dividende} : {dividende} − {diviseur * quotient} = <strong>{reste}</strong>.
            </li>
            <li>
              <strong>Le plus grand multiple.</strong> C'est exactement {diviseur} × {quotient} ={' '}
              <strong>{diviseur * quotient}</strong>. Le multiple suivant, {diviseur * (quotient + 1)}, serait
              trop grand.
            </li>
            <li>
              <strong>Le plus grand reste possible.</strong> Le reste doit rester{' '}
              <em>strictement inférieur</em> au diviseur : s'il atteignait {diviseur}, on pourrait encore enlever
              un {diviseur} et augmenter le quotient de 1. Le plus grand reste possible est donc{' '}
              {diviseur} − 1 = <strong>{diviseur - 1}</strong>.
            </li>
            <li>
              <strong>La vérification.</strong> On recompose toujours : {diviseur} × {quotient} + {reste} ={' '}
              {diviseur * quotient} + {reste} = <strong>{dividende}</strong>. On retrouve le dividende, donc les
              deux réponses sont justes.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Vérifie systématiquement avec l'égalité <strong>diviseur × quotient + reste = dividende</strong>.
              Elle détecte presque toutes les erreurs.
            </li>
            <li>
              Si ton reste est supérieur ou égal au diviseur, c'est que le quotient est trop petit : ajoute 1 au
              quotient et recommence.
            </li>
            <li>
              Dans une division euclidienne, quotient et reste sont des <strong>entiers</strong> : il n'y a pas de
              virgule. {dividende} ÷ {diviseur} ne s'écrit pas ici avec des décimales.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
