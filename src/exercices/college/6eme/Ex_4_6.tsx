import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { comparer, dec, ecrire, verifierStrictementEntre, type Decimal } from './_commun.ts';

/**
 * Exercice : comparer deux nombres décimaux.
 *
 *   Les paires sont construites pour piéger : même partie entière, et un nombre
 *   de décimales différent. « Le plus long est le plus grand » est l'erreur la
 *   plus répandue de l'année — 7,9 est plus grand que 7,85.
 *
 *   Q1 : comparer deux temps (<, > ou =).
 *   Q2 : reconnaître le meilleur temps parmi quatre.
 *   Q3 : trouver un nombre strictement compris entre deux valeurs proches.
 */

/* ===== Logique ===== */

const NAGEUSES = ['Inès', 'Léa', 'Sarah', 'Nour', 'Maya', 'Chloé', 'Jade', 'Lina'];

export type Exercice = {
  a: Decimal;
  b: Decimal;
  nomA: string;
  nomB: string;
  /** Q2 : quatre temps, dont un seul est le plus petit. */
  lot: Decimal[];
  /** Q3 : deux bornes strictement ordonnées et proches. */
  borneBasse: Decimal;
  borneHaute: Decimal;
};

/** Une paire piégeuse : même partie entière, longueurs décimales différentes. */
function pairePiege(): [Decimal, Decimal] {
  const e = entier(10, 59); // dixièmes de seconde sur deux chiffres
  switch (choisir(['courtPlusGrand', 'longPlusGrand', 'egaux'] as const)) {
    case 'courtPlusGrand': {
      // 7,9 contre 7,85 : le plus court est le plus grand.
      const d = entier(2, 9);
      const c = entier(1, 9);
      return [dec(e * 10 + d, 1), dec(e * 100 + (d - 1) * 10 + c, 2)];
    }
    case 'longPlusGrand': {
      // 3,105 contre 3,2 : le plus long est le plus petit.
      const d = entier(1, 8);
      return [dec(e * 1000 + d * 100 + entier(0, 9) * 10 + entier(1, 9), 3), dec(e * 10 + d + 1, 1)];
    }
    default: {
      // 5,70 et 5,7 : deux écritures du même nombre.
      const d = entier(1, 9);
      return [dec(e * 100 + d * 10, 2), dec(e * 10 + d, 1)];
    }
  }
}

export function genererExercice(): Exercice {
  const [a, b] = pairePiege();
  const [nomA, nomB] = melanger(NAGEUSES).slice(0, 2);

  // Quatre temps distincts, d'écritures variées, avec un minimum unique.
  const base = entier(10, 50);
  const lot: Decimal[] = [];
  while (lot.length < 4) {
    const candidat = choisir([
      dec(base * 10 + entier(0, 9), 1),
      dec(base * 100 + entier(0, 99), 2),
      dec(base * 1000 + entier(0, 999), 3),
    ]);
    if (!lot.some((x) => comparer(x, candidat) === 0)) lot.push(candidat);
  }

  // Deux bornes proches mais distinctes, pour qu'il faille passer aux centièmes.
  const basse = dec(entier(20, 80) * 10 + entier(0, 8), 1);
  return {
    a,
    b,
    nomA,
    nomB,
    lot,
    borneBasse: basse,
    borneHaute: dec(basse.chiffres + 1, 1),
  };
}

export const meilleur = (lot: Decimal[]) => lot.reduce((m, x) => (comparer(x, m) < 0 ? x : m), lot[0]);

export const questions = (exo: Exercice): Question[] => {
  const signe = comparer(exo.a, exo.b);
  return [
    {
      type: 'choix',
      id: 'comparer',
      libelle: (
        <>
          {exo.nomA} a nagé en <strong>{ecrire(exo.a)} s</strong> et {exo.nomB} en{' '}
          <strong>{ecrire(exo.b)} s</strong>. Quel signe faut-il écrire entre {ecrire(exo.a)} et {ecrire(exo.b)} ?
        </>
      ),
      attendu: signe === 0 ? 'egal' : signe < 0 ? 'inferieur' : 'superieur',
      enLigne: true,
      options: [
        { valeur: 'inferieur', contenu: <>&lt;</> },
        { valeur: 'egal', contenu: <>=</> },
        { valeur: 'superieur', contenu: <>&gt;</> },
      ],
    },
    {
      type: 'choix',
      id: 'meilleur',
      libelle: <>Quatre nageuses ont ces temps. Lequel est le meilleur, c'est-à-dire le plus petit ?</>,
      attendu: ecrire(meilleur(exo.lot)),
      enLigne: true,
      options: exo.lot.map((x) => ({ valeur: ecrire(x), contenu: <>{ecrire(x)} s</> })),
    },
    {
      type: 'expression',
      id: 'entre',
      libelle: (
        <>
          Donne un nombre décimal strictement compris entre <strong>{ecrire(exo.borneBasse)}</strong> et{' '}
          <strong>{ecrire(exo.borneHaute)}</strong>.
        </>
      ),
      verifier: verifierStrictementEntre(exo.borneBasse, exo.borneHaute),
      placeholder: 'Ex : 4,25',
      aide: 'Plusieurs réponses sont possibles : il suffit d’en donner une.',
    },
  ];
};

/* ===== Affichage ===== */

export default function ComparerDecimaux() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { a, b, borneBasse, borneHaute } = exo;
  const signe = comparer(a, b);
  const symbole = signe === 0 ? '=' : signe < 0 ? '<' : '>';
  const dMax = Math.max(a.decimales, b.decimales);
  const aLong = ecrire({ chiffres: a.chiffres * 10 ** (dMax - a.decimales), decimales: dMax });
  const bLong = ecrire({ chiffres: b.chiffres * 10 ** (dMax - b.decimales), decimales: dMax });
  const best = meilleur(exo.lot);
  const milieu = dec(borneBasse.chiffres * 10 + 5, 2);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Pour comparer deux nombres décimaux, on compare d'abord les parties entières. Si elles sont égales, on
          compare les dixièmes, puis les centièmes, puis les millièmes — rang par rang, de gauche à droite.
        </p>
        <p>
          Le nombre qui a le plus de chiffres n'est pas forcément le plus grand : ce qui compte, c'est la valeur de
          chaque rang.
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
            {ecrire(a)} {symbole} {ecrire(b)}, le meilleur temps du lot est {ecrire(best)} s, et il existe une
            infinité de nombres entre {ecrire(borneBasse)} et {ecrire(borneHaute)}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La comparaison.</strong> Les deux nombres n'ont pas le même nombre de décimales. On complète
              avec des zéros pour les mettre au même rang — cela ne change pas leur valeur :
              <div className="exercice-formule">
                {aLong} {symbole} {bLong}
              </div>
              {signe === 0 ? (
                <>Les deux écritures donnent exactement le même nombre : les temps sont égaux.</>
              ) : (
                <>
                  En lisant rang par rang, on voit que {ecrire(signe < 0 ? a : b)} est le plus petit. Donc{' '}
                  {ecrire(a)} {symbole} {ecrire(b)}.
                </>
              )}
            </li>
            <li>
              <strong>Le meilleur temps.</strong> Même méthode : on aligne les virgules et on compare rang par
              rang. Parmi {exo.lot.map(ecrire).join(' · ')}, le plus petit est <strong>{ecrire(best)}</strong>.
              Attention, en natation le meilleur temps est le plus <em>petit</em>.
            </li>
            <li>
              <strong>Un nombre entre les deux.</strong> {ecrire(borneBasse)} et {ecrire(borneHaute)} se suivent au
              rang des dixièmes : il n'y a pas d'entier entre eux, ni même de dixième. Il faut donc descendre d'un
              rang et utiliser les centièmes, par exemple <strong>{ecrire(milieu)}</strong>.
            </li>
            <li>
              <strong>Ce qu'il faut retenir.</strong> Entre deux nombres décimaux différents, on peut toujours en
              glisser un autre : il suffit d'ajouter un rang. Ce n'est pas vrai pour les entiers, où rien ne
              s'intercale entre 4 et 5.
            </li>
          </>
        }
        conseils={
          <>
            <li>Aligne les virgules les unes sous les autres avant de comparer : les rangs se correspondent alors.</li>
            <li>
              Ajouter des zéros à la fin d'un nombre décimal ne change pas sa valeur : {ecrire(b)} et {bLong} sont
              le même nombre. En ajouter devant la virgule, si.
            </li>
            <li>
              Ne compare jamais en comptant les chiffres : 7,9 est plus grand que 7,85, même s'il en a moins.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
