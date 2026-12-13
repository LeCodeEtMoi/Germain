import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';

/**
 * Exercice : tester la primalité par divisions successives.
 *
 *   La méthode, dans l'ordre où on l'applique à la main :
 *     1. borner la recherche par √n ;
 *     2. parcourir 2, 3, 5, 7, 11, 13… sous cette borne ;
 *     3. trancher chacun par sa règle de divisibilité.
 *
 *   Ce fichier ne dépend QUE de ./_commun.ts. Les deux ou trois fonctions
 *   d'arithmétique dont il a besoin tiennent en quelques lignes et sont
 *   définies ici : l'exercice fonctionne donc seul, sans aucun autre
 *   fichier d'outils à installer.
 */

/* ===== Arithmétique, en local ===== */

const PREMIERS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31] as const;

/** Le plus petit diviseur premier de n. Vaut n lui-même si n est premier. */
export function plusPetitFacteur(n: number): number {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return d;
  return n;
}

export const estPremier = (n: number): boolean => n >= 2 && plusPetitFacteur(n) === n;

/** La décomposition complète, sous forme de facteurs premiers répétés. */
export function facteursPremiers(n: number): number[] {
  const liste: number[] = [];
  let reste = n;
  while (reste > 1) {
    const p = plusPetitFacteur(reste);
    liste.push(p);
    reste /= p;
  }
  return liste;
}

/** Les premiers à essayer : tous ceux dont le carré ne dépasse pas n. */
export const premiersAEssayer = (n: number): number[] => PREMIERS.filter((p) => p * p <= n);

/** La règle de 7 : on tronque le dernier chiffre et on lui retranche son double. */
export const regleDe7 = (x: number) => Math.floor(x / 10) - 2 * (x % 10);

/** La règle de 11 : somme alternée des chiffres, en partant de la gauche. */
export const regleDe11 = (x: number) =>
  String(x)
    .split('')
    .reduce((somme, c, i) => somme + (i % 2 === 0 ? 1 : -1) * Number(c), 0);

/* ===== Tirage ===== */

/**
 * Les entiers de trois chiffres, rangés selon leur plus petit facteur premier.
 * La table est construite une fois pour toutes au chargement du module : le
 * tirage se contente ensuite d'y puiser, sans aucune boucle d'essais.
 *
 * La borne basse est 121 pour que 11 figure toujours dans la liste des
 * premiers à essayer — les deux règles travaillées ici sont donc toujours
 * utiles.
 */
const PAR_PLUS_PETIT_FACTEUR: Map<number, number[]> = (() => {
  const table = new Map<number, number[]>();
  for (let n = 121; n <= 999; n++) {
    const p = plusPetitFacteur(n);
    // Les nombres premiers sont rangés ensemble sous la clé 0.
    const cle = p === n ? 0 : p;
    const liste = table.get(cle);
    if (liste) liste.push(n);
    else table.set(cle, [n]);
  }
  return table;
})();

/**
 * Les cas possibles. Chaque facteur apparaît une fois : 2, 3, 5, 7, 11, 13…
 * ont donc tous la même chance d'être celui qui tranche. La clé 0 — « n est
 * premier » — est répétée pour revenir environ une fois sur quatre, car
 * c'est le cas qui oblige à dérouler toute la liste.
 */
const CAS: number[] = (() => {
  const facteurs = [...PAR_PLUS_PETIT_FACTEUR.keys()].filter((c) => c !== 0).sort((a, b) => a - b);
  return [...facteurs, 0, 0, 0, 0];
})();

export type Exercice = { n: number };

export function genererExercice(): Exercice {
  const cas = choisir(CAS);
  return { n: choisir(PAR_PLUS_PETIT_FACTEUR.get(cas)!) };
}

/* ===== Réponses ===== */

export const racine = (exo: Exercice) => Math.floor(Math.sqrt(exo.n));
export const listeAEssayer = (exo: Exercice) => premiersAEssayer(exo.n);
export const nEstPremier = (exo: Exercice) => estPremier(exo.n);
export const plusPetitDiviseur = (exo: Exercice) => plusPetitFacteur(exo.n);

export const questions = (exo: Exercice): Question[] => {
  const liste = listeAEssayer(exo);
  const bonneListe = liste.join(', ');
  // Trois listes fausses : une trop courte, une trop longue, et celle qui
  // irait un cran trop loin après la racine.
  // 37 prolonge le tableau : pour n ⩾ 961 la liste contient déjà tous les
  // premiers jusqu'à 31, et il faut bien un cran de plus pour le leurre.
  const suivant = PREMIERS[liste.length] ?? 37;
  const leurres = [
    liste.slice(0, -1).join(', '),
    [...liste, suivant].join(', '),
    [...PREMIERS.filter((p) => p <= racine(exo) + 6)].join(', '),
  ];
  const options = [bonneListe, ...leurres].filter((t, i, l) => l.indexOf(t) === i);

  return [
    {
      type: 'nombre',
      id: 'borne',
      libelle: (
        <>
          Jusqu'à quel entier faut-il pousser les essais pour décider si{' '}
          <strong>{exo.n}</strong> est premier ? Autrement dit, que vaut{' '}
          <MathTex tex={`\\lfloor \\sqrt{${exo.n}} \\rfloor`} /> ?
        </>
      ),
      attendu: racine(exo),
      placeholder: 'Ex : 10',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'liste',
      libelle: <>Quels nombres premiers faut-il essayer, et eux seuls ?</>,
      attendu: bonneListe,
      options: melanger(options).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
    {
      type: 'nombre',
      id: 'sept',
      libelle: (
        <>
          Applique la règle de 7 à <strong>{exo.n}</strong> : retranche deux fois le chiffre des unités au
          nombre privé de ce chiffre. Que trouves-tu ?
        </>
      ),
      attendu: regleDe7(exo.n),
      placeholder: 'Ex : -7',
      aide: 'Un entier relatif, éventuellement négatif.',
    },
    {
      type: 'nombre',
      id: 'onze',
      libelle: (
        <>
          Applique la règle de 11 à <strong>{exo.n}</strong> : fais la somme alternée de ses chiffres, en
          commençant par un plus. Que trouves-tu ?
        </>
      ),
      attendu: regleDe11(exo.n),
      placeholder: 'Ex : 0',
      aide: 'Un entier relatif, éventuellement négatif.',
    },
    {
      type: 'choix',
      id: 'conclusion',
      libelle: <>Au terme des essais, <strong>{exo.n}</strong> est-il premier ?</>,
      attendu: nEstPremier(exo) ? 'oui' : 'non',
      enLigne: true,
      options: [
        { valeur: 'oui', contenu: <>Oui</> },
        { valeur: 'non', contenu: <>Non</> },
      ],
    },
    {
      type: 'nombre',
      id: 'diviseur',
      libelle: <>Quel est le plus petit diviseur premier de <strong>{exo.n}</strong> ?</>,
      attendu: plusPetitDiviseur(exo),
      placeholder: 'Ex : 7',
      aide: 'Un nombre premier. Si le nombre est premier, son plus petit diviseur premier est lui-même.',
    },
  ];
};

/* ===== Affichage ===== */

/** Le verdict de chaque règle, tel qu'on le rédige à la main. */
function TableauDesRegles({ n }: { n: number }) {
  const chiffres = String(n).split('').map(Number);
  const sommeChiffres = chiffres.reduce((a, b) => a + b, 0);
  const arret = plusPetitFacteur(n);

  const lignes = premiersAEssayer(n).map((p) => {
    const divise = n % p === 0;
    let regle = 'on pose la division';
    let detail = `${n} ÷ ${p}`;
    if (p === 2) {
      regle = 'le nombre est pair';
      detail = `${n} est ${n % 2 === 0 ? 'pair' : 'impair'}`;
    } else if (p === 3) {
      regle = 'la somme des chiffres est dans la table de 3';
      detail = `${chiffres.join(' + ')} = ${sommeChiffres}`;
    } else if (p === 5) {
      regle = 'le nombre finit par 0 ou 5';
      detail = `il finit par ${n % 10}`;
    } else if (p === 7) {
      regle = 'tronquer, puis retrancher deux fois le dernier chiffre';
      detail = `${Math.floor(n / 10)} − 2 × ${n % 10} = ${regleDe7(n)}`;
    } else if (p === 11) {
      regle = 'somme alternée des chiffres';
      detail =
        chiffres.map((c, i) => (i === 0 ? `${c}` : `${i % 2 === 0 ? '+' : '−'} ${c}`)).join(' ') +
        ` = ${regleDe11(n)}`;
    }
    // Une fois le diviseur trouvé, on s'arrête : les lignes suivantes ne
    // sont plus parcourues dans la pratique.
    return { p, regle, detail, divise, apresArret: p > arret && arret !== n };
  });

  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">Premier</th>
            <th scope="col">Règle</th>
            <th scope="col">Pour {n}</th>
            <th scope="col">Divise ?</th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.p}>
              <th scope="row">{l.p}</th>
              <td>{l.regle}</td>
              <td>{l.apresArret ? '—' : l.detail}</td>
              <td>{l.apresArret ? 'inutile' : l.divise ? 'oui' : 'non'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function TesterLaPrimalite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { n } = exo;
  const r = racine(exo);
  const liste = listeAEssayer(exo);
  const sept = regleDe7(n);
  const onze = regleDe11(n);
  const premier = nEstPremier(exo);
  const petit = plusPetitDiviseur(exo);
  const cofacteur = premier ? 1 : n / petit;
  const facteurs = facteursPremiers(n);
  const ecriture = facteurs.join(' × ');
  // Les premiers réellement parcourus avant de tomber sur le diviseur.
  const parcourus = premier ? liste : liste.filter((p) => p <= petit);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Pour savoir si un entier <MathTex tex="n" /> est premier, on l'essaie contre les nombres premiers
          successifs : 2, 3, 5, 7, 11, 13… en s'appuyant sur les règles de divisibilité plutôt que sur des
          divisions posées. On s'arrête au premier qui divise.
        </p>
        <p>
          Le point décisif est de savoir <strong>quand abandonner</strong>. Inutile d'aller jusqu'à{' '}
          <MathTex tex="n" /> : si <MathTex tex="n" /> se factorise en{' '}
          <MathTex tex="n = a \times b" /> avec <MathTex tex="a \leqslant b" />, alors{' '}
          <MathTex tex="a^2 \leqslant ab = n" />, donc <MathTex tex="a \leqslant \sqrt{n}" />. Le plus petit
          facteur est toujours sous la racine.
        </p>
        <div className="exercice-formule">
          Si aucun premier <MathTex tex="p \leqslant \sqrt{n}" /> ne divise <MathTex tex="n" />, alors{' '}
          <MathTex tex="n" /> est premier.
        </div>
        <p>
          Deux règles méritent d'être connues, parce qu'elles évitent de poser la division. Pour{' '}
          <strong>7</strong> : on enlève le chiffre des unités et on le retranche deux fois au nombre restant ;
          si le résultat est divisible par 7, le nombre de départ l'est aussi. Pour <strong>11</strong> : on
          fait la somme alternée des chiffres ; si elle est divisible par 11 — zéro compris — le nombre l'est
          aussi.
        </p>
        <div className="exercice-formule">
          119 : 11 − 2 × 9 = −7, divisible par 7, donc 119 = 7 × 17
          <br />
          187 : 1 − 8 + 7 = 0, divisible par 11, donc 187 = 11 × 17
        </div>
        <p>
          Le nombre à étudier est <strong>{n}</strong>.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={<p>{premier ? `${n} est premier.` : `${n} = ${ecriture}.`}</p>}
        correction={
          <>
            <li>
              <strong>La borne.</strong>{' '}
              <MathTex tex={`\\sqrt{${n}} \\approx ${Math.sqrt(n).toFixed(1).replace('.', ',')}`} />, donc on
              s'arrête à <strong>{r}</strong>. Si {n} avait un diviseur plus grand que {r}, son cofacteur serait
              plus petit que {r} et on l'aurait déjà rencontré.
            </li>
            <li>
              <strong>Les premiers à essayer.</strong> Ce sont ceux qui ne dépassent pas {r} :{' '}
              <strong>{liste.join(', ')}</strong>. Soit {liste.length} essais au plus, au lieu des{' '}
              {n - 2} divisions d'une recherche naïve.
            </li>
            <li>
              <strong>Le tableau des règles.</strong>
              <TableauDesRegles n={n} />
              {premier ? (
                <>Aucune règle ne conclut : il a fallu aller jusqu'au bout de la liste.</>
              ) : (
                <>
                  On s'arrête dès que {petit} divise {n} : les premiers suivants ne sont pas examinés, puisque
                  la question « {n} est-il premier ? » est déjà tranchée.
                </>
              )}
            </li>
            <li>
              <strong>La règle de 7 sur {n}.</strong> On tronque : {Math.floor(n / 10)}, et le chiffre des
              unités est {n % 10}. On calcule {Math.floor(n / 10)} − 2 × {n % 10} ={' '}
              <strong>{sept}</strong>.{' '}
              {sept % 7 === 0 ? (
                <>
                  {sept} est divisible par 7, donc {n} l'est aussi.
                </>
              ) : (
                <>
                  {sept} n'est pas divisible par 7, donc {n} ne l'est pas non plus.
                </>
              )}{' '}
              Un résultat négatif ne gêne pas : seul compte le fait qu'il soit multiple de 7.
            </li>
            <li>
              <strong>La règle de 11 sur {n}.</strong> Somme alternée, en partant de la gauche :{' '}
              {String(n)
                .split('')
                .map((c, i) => (i === 0 ? c : `${i % 2 === 0 ? '+' : '−'} ${c}`))
                .join(' ')}{' '}
              = <strong>{onze}</strong>.{' '}
              {onze % 11 === 0 ? (
                <>
                  C'est un multiple de 11, donc {n} aussi.
                </>
              ) : (
                <>
                  Ce n'est pas un multiple de 11, donc {n} n'est pas divisible par 11.
                </>
              )}
            </li>
            <li>
              <strong>La conclusion.</strong>{' '}
              {premier ? (
                <>
                  Aucun des premiers {liste.join(', ')} ne divise {n}. Comme on a couvert tous les candidats
                  jusqu'à <MathTex tex={`\\sqrt{${n}}`} />, <strong>{n} est premier</strong>. Son plus petit
                  diviseur premier est donc lui-même : {n}.
                </>
              ) : (
                <>
                  En parcourant {parcourus.join(', ')}, le premier à diviser {n} est <strong>{petit}</strong> :
                  c'est donc son plus petit diviseur premier. On obtient{' '}
                  <strong>
                    {n} = {petit} × {cofacteur}
                  </strong>
                  {estPremier(cofacteur) ? (
                    <>, et {cofacteur} est premier à son tour : la décomposition est terminée.</>
                  ) : (
                    <>
                      . Il reste à décomposer {cofacteur}, ce qui donne finalement {n} = {ecriture}.
                    </>
                  )}
                </>
              )}
            </li>
            <li>
              <strong>Ce que cela coûte.</strong> La méthode demande environ{' '}
              <MathTex tex="\sqrt{n}" /> essais. Elle reste praticable ici, mais pour un module RSA de 2048
              bits, <MathTex tex="\sqrt{n}" /> dépasse de très loin le nombre d'opérations réalisables : c'est
              exactement cette dissymétrie qui protège la clé privée.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              La borne est <MathTex tex="\sqrt{n}" />, pas <MathTex tex="n/2" />. Tester jusqu'à{' '}
              {Math.floor(n / 2)} au lieu de {r} multiplierait le travail par plus de{' '}
              {Math.floor(n / 2 / r)} sans rien apporter.
            </li>
            <li>
              On n'essaie que des <strong>nombres premiers</strong>. Inutile de tester 9 : si 3 ne divise pas{' '}
              {n}, 9 ne le divisera pas davantage.
            </li>
            <li>
              Prends les règles <strong>dans l'ordre</strong>. Les deux premières sont les plus rapides à
              trancher, et quand elles concluent, tout le reste devient inutile.
            </li>
            <li>
              Les règles de 7 et de 11 peuvent se répéter si le résultat reste grand. Pour 1 001 : 100 − 2 = 98,
              puis 9 − 16 = −7, divisible par 7. Et une somme alternée nulle compte comme divisible par 11 :
              zéro est un multiple de tout entier.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
