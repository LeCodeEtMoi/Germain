import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { MathTex, pourcentageDe, quantitePourTaux } from './_commun.ts';

/**
 * Exercice : appliquer un pourcentage.
 *
 *   Un pourcentage est une proportionnalité de coefficient t/100. On le
 *   calcule donc en divisant par 100 puis en multipliant par t — ou, mieux,
 *   en prenant la fraction correspondante quand elle est simple.
 *
 *   Toutes les quantités sont choisies pour que le résultat soit entier.
 */

/* ===== Logique ===== */

const ENQUETES = [
  { lieu: 'au collège', quoi: 'élèves', trait: 'viennent à vélo' },
  { lieu: 'dans le club', quoi: 'adhérents', trait: 'ont renouvelé leur inscription' },
  { lieu: 'à la médiathèque', quoi: 'ouvrages', trait: 'sont des documentaires' },
  { lieu: 'au cinéma', quoi: 'spectateurs', trait: 'ont réservé en ligne' },
];

export type Exercice = {
  taux: number;
  effectif: number;
  /** Un second taux, appliqué à une autre quantité. */
  tauxBis: number;
  effectifBis: number;
  enquete: (typeof ENQUETES)[number];
};

export function genererExercice(): Exercice {
  const taux = choisir([4, 8, 12, 15, 16, 24, 35, 45, 60, 65, 80]);
  const tauxBis = choisir([5, 6, 14, 18, 22, 28, 36, 55, 70, 85]);
  return {
    taux,
    effectif: quantitePourTaux(taux, 200, 2000),
    tauxBis,
    effectifBis: quantitePourTaux(tauxBis, 150, 1200),
    enquete: choisir(ENQUETES),
  };
}

export const resultat = (exo: Exercice) => pourcentageDe(exo.taux, exo.effectif);
export const resultatBis = (exo: Exercice) => pourcentageDe(exo.tauxBis, exo.effectifBis);
export const complementaire = (exo: Exercice) => exo.effectif - resultat(exo);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'principal',
    libelle: (
      <>
        Sur les {exo.effectif} {exo.enquete.quoi} {exo.enquete.lieu},{' '}
        <strong>{exo.taux} %</strong> {exo.enquete.trait}. Combien cela fait-il de {exo.enquete.quoi} ?
      </>
    ),
    attendu: resultat(exo),
    placeholder: 'Ex : 180',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'complement',
    libelle: <>Combien ne sont pas dans ce cas ?</>,
    attendu: complementaire(exo),
    placeholder: 'Ex : 420',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'secondaire',
    libelle: (
      <>
        Autre calcul : combien font <strong>{exo.tauxBis} %</strong> de {exo.effectifBis} ?
      </>
    ),
    attendu: resultatBis(exo),
    placeholder: 'Ex : 96',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'sens',
    libelle: (
      <>
        Que signifie « {exo.taux} % » ?
      </>
    ),
    attendu: `${exo.taux} sur 100`,
    options: [
      { valeur: `${exo.taux} sur 100`, contenu: <>{exo.taux} sur 100</> },
      { valeur: `100 sur ${exo.taux}`, contenu: <>100 sur {exo.taux}</> },
      { valeur: `${exo.taux} de plus que 100`, contenu: <>{exo.taux} de plus que 100</> },
    ],
  },
];

/* ===== Affichage ===== */

export default function AppliquerUnPourcentage() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const r = resultat(exo);
  const c = complementaire(exo);
  const rb = resultatBis(exo);
  const produit = exo.effectif * exo.taux;
  const produitBis = exo.effectifBis * exo.tauxBis;
  const produitComplement = exo.effectif * (100 - exo.taux);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Un pourcentage est une proportion rapportée à 100. Dire « {exo.taux} % », c'est dire{' '}
          <strong>{exo.taux} pour cent</strong>, c'est-à-dire la fraction{' '}
          <MathTex tex={`\\dfrac{${exo.taux}}{100}`} /> de la quantité.
        </p>
        <div className="exercice-formule">
          t % de n = n ÷ 100 × t
        </div>
        <p>
          C'est une situation de proportionnalité ordinaire, de coefficient{' '}
          <MathTex tex={`\\dfrac{${exo.taux}}{100}`} /> : on passe par 1 %, puis on multiplie.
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
            Cela fait {r} {exo.enquete.quoi} sur {exo.effectif}, il en reste {c}, et {exo.tauxBis} % de{' '}
            {exo.effectifBis} valent {rb}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le calcul.</strong> Prendre {exo.taux} % de {exo.effectif}, c'est prendre{' '}
              <MathTex tex={`\\dfrac{${exo.taux}}{100}`} /> de {exo.effectif}. On multiplie puis on divise, ce
              qui garde des nombres entiers : {exo.effectif} × {exo.taux} = {produit}, puis {produit} ÷ 100 ={' '}
              <strong>{r}</strong>.
            </li>
            <li>
              <strong>Le complément.</strong> Si {exo.taux} % sont concernés, les autres représentent 100 −{' '}
              {exo.taux} = {100 - exo.taux} %. On peut donc soustraire ({exo.effectif} − {r} ={' '}
              <strong>{c}</strong>) ou calculer directement {100 - exo.taux} % de {exo.effectif} :{' '}
              {exo.effectif} × {100 - exo.taux} = {produitComplement}, puis ÷ 100 = {c}. Les deux chemins se
              rejoignent.
            </li>
            <li>
              <strong>Le second calcul.</strong> Même méthode : {exo.effectifBis} × {exo.tauxBis} ={' '}
              {produitBis}, puis {produitBis} ÷ 100 = <strong>{rb}</strong>.
            </li>
            <li>
              <strong>Le sens du symbole.</strong> « {exo.taux} % » se lit « {exo.taux} pour cent », donc{' '}
              <strong>{exo.taux} sur 100</strong>. Ce n'est ni une quantité fixe ni un ajout : c'est une
              proportion, qui n'a de sens que rapportée à un total.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Un pourcentage inférieur à 100 % donne toujours un résultat{' '}
              <strong>plus petit</strong> que la quantité de départ. {r} est bien inférieur à {exo.effectif}.
            </li>
            <li>
              Repère les pourcentages faciles pour contrôler : 50 % c'est la moitié, 25 % le quart, 10 % le
              dixième. Ici {exo.taux} % est{' '}
              {exo.taux < 50 ? 'inférieur à 50 %' : exo.taux === 50 ? 'exactement 50 %' : 'supérieur à 50 %'}, donc le
              résultat doit être {exo.taux < 50 ? 'inférieur' : exo.taux === 50 ? 'égal' : 'supérieur'} à la
              moitié de {exo.effectif}.
            </li>
            <li>
              Les pourcentages ne se comparent qu'à total égal : 30 % d'une classe de 20 et 30 % d'une classe de
              30 ne représentent pas le même nombre d'élèves.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
