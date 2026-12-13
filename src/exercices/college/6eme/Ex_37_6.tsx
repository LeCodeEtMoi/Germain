import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { MathTex, POURCENTAGES_USUELS, pourcentageDe } from './_commun.ts';

/**
 * Exercice : les pourcentages usuels, de tête.
 *
 *   50 %, 25 %, 10 % et 20 % se calculent sans poser d'opération, parce que
 *   ce sont des fractions simples. L'exercice fait aussi composer deux
 *   raccourcis (15 % = 10 % + 5 %), méthode très utile au quotidien.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** Trois quantités, une par raccourci. */
  usuels: { taux: number; equivaut: string; diviseur: number; quantite: number }[];
  /** La quantité sur laquelle on décompose 15 %. */
  quantiteQuinze: number;
};

export function genererExercice(): Exercice {
  const choisis = melanger(POURCENTAGES_USUELS).slice(0, 3);
  return {
    usuels: choisis.map((u) => ({
      taux: u.taux,
      equivaut: u.equivaut,
      diviseur: u.diviseur,
      // Un multiple du diviseur ET de 20, pour que tous les résultats tombent juste.
      quantite: entier(3, 30) * 20,
    })),
    quantiteQuinze: entier(3, 30) * 20,
  };
}

export const resultatUsuel = (u: Exercice['usuels'][number]) => u.quantite / u.diviseur;
export const dixPourCent = (exo: Exercice) => exo.quantiteQuinze / 10;
export const cinqPourCent = (exo: Exercice) => exo.quantiteQuinze / 20;
export const quinzePourCent = (exo: Exercice) => pourcentageDe(15, exo.quantiteQuinze);

export const questions = (exo: Exercice): Question[] => [
  ...exo.usuels.map((u, i) => ({
    type: 'nombre' as const,
    id: `usuel${i}`,
    libelle: (
      <>
        Calcule de tête <strong>{u.taux} % de {u.quantite}</strong>.
      </>
    ),
    attendu: resultatUsuel(u),
    placeholder: 'Ex : 120',
    aide: 'Un nombre entier.',
  })),
  {
    type: 'nombre',
    id: 'quinze',
    libelle: (
      <>
        Et <strong>15 % de {exo.quantiteQuinze}</strong> ? (Aide : 15 % = 10 % + 5 %.)
      </>
    ),
    attendu: quinzePourCent(exo),
    placeholder: 'Ex : 90',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

export default function PourcentagesUsuels() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const dix = dixPourCent(exo);
  const cinq = cinqPourCent(exo);
  const quinze = quinzePourCent(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Certains pourcentages sont des fractions si simples qu'il ne faut rien poser. Les reconnaître fait
          gagner un temps considérable, et permet de vérifier un calcul plus compliqué d'un coup d'œil.
        </p>
        <div className="exercice-formule">
          50 % = <MathTex tex={'\\dfrac{1}{2}'} /> · 25 % = <MathTex tex={'\\dfrac{1}{4}'} /> · 20 % ={' '}
          <MathTex tex={'\\dfrac{1}{5}'} /> · 10 % = <MathTex tex={'\\dfrac{1}{10}'} />
        </div>
        <p>
          Les autres se fabriquent en combinant ceux-là : 15 % = 10 % + 5 %, 30 % = 3 × 10 %, 75 % = 50 % + 25 %.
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
            {exo.usuels.map((u, i) => (
              <span key={u.taux}>
                {i > 0 ? ', ' : ''}
                {u.taux} % de {u.quantite} = {resultatUsuel(u)}
              </span>
            ))}
            , et 15 % de {exo.quantiteQuinze} = {quinze}.
          </p>
        }
        correction={
          <>
            {exo.usuels.map((u) => (
              <li key={u.taux}>
                <strong>{u.taux} % de {u.quantite}.</strong> {u.taux} %, c'est {u.equivaut}, donc on divise
                simplement par {u.diviseur} : {u.quantite} ÷ {u.diviseur} ={' '}
                <strong>{resultatUsuel(u)}</strong>.
              </li>
            ))}
            <li>
              <strong>15 % de {exo.quantiteQuinze}, par décomposition.</strong> 10 % donnent{' '}
              {exo.quantiteQuinze} ÷ 10 = {dix}. Et 5 %, c'est la moitié de 10 %, donc {dix} ÷ 2 ={' '}
              {cinq}. Il reste à additionner : {dix} + {cinq} = <strong>{quinze}</strong>.
            </li>
            <li>
              <strong>Pourquoi on a le droit d'additionner.</strong> Les pourcentages d'une{' '}
              <em>même</em> quantité s'additionnent, parce que la proportionnalité conserve les sommes. 10 % + 5 %
              portent tous deux sur {exo.quantiteQuinze}, donc leurs résultats s'ajoutent. Attention : cela ne
              marcherait pas si les deux pourcentages portaient sur des totaux différents.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              10 % se lit directement : il suffit de <strong>décaler la virgule</strong> d'un rang vers la
              gauche. 10 % de {exo.quantiteQuinze}, c'est {dix}.
            </li>
            <li>
              Pour 5 %, prends la moitié de 10 %. Pour 30 %, prends trois fois 10 %. Presque tous les
              pourcentages courants se construisent ainsi.
            </li>
            <li>
              Ces raccourcis servent aussi de contrôle : si tu calcules 48 % de quelque chose, le résultat doit
              être juste en dessous de la moitié.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
