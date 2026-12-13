import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { comparer, dec, ecrire, verifierRangement, type Decimal } from './_commun.ts';

/**
 * Exercice : ranger des nombres décimaux.
 *
 *   Les cinq nombres partagent la même partie entière et n'ont pas tous le même
 *   nombre de décimales : il faut vraiment comparer rang par rang, et non à vue.
 *
 *   Q1 : ranger dans l'ordre croissant.
 *   Q2 : ranger un autre lot dans l'ordre décroissant.
 */

/* ===== Logique ===== */

const PRENOMS = ['Adam', 'Yanis', 'Louna', 'Elsa', 'Noah', 'Rayan', 'Jade', 'Camille', 'Sofia', 'Tom'];

export type Exercice = { tailles: Decimal[]; prenoms: string[]; sauts: Decimal[] };

/**
 * `n` décimaux distincts de même partie entière, avec 1, 2 ou 3 décimales.
 * `minDixiemes` et `maxDixiemes` bornent la partie décimale pour rester réaliste :
 * des élèves mesurent entre 1,3 m et 1,8 m, pas 1,0 m.
 */
function lot(partieEntiere: number, n: number, minDixiemes = 0, maxDixiemes = 9): Decimal[] {
  const liste: Decimal[] = [];
  while (liste.length < n) {
    const d = choisir([1, 2, 3]);
    const apres = entier(minDixiemes * 10 ** (d - 1), (maxDixiemes + 1) * 10 ** (d - 1) - 1);
    const candidat = dec(partieEntiere * 10 ** d + apres, d);
    if (!liste.some((x) => comparer(x, candidat) === 0)) liste.push(candidat);
  }
  return liste;
}

export function genererExercice(): Exercice {
  return {
    tailles: lot(1, 5, 3, 7),
    prenoms: melanger(PRENOMS).slice(0, 5),
    sauts: lot(entier(2, 4), 5, 0, 9),
  };
}

export const croissant = (liste: Decimal[]) => [...liste].sort((x, y) => comparer(x, y));
export const decroissant = (liste: Decimal[]) => [...liste].sort((x, y) => comparer(y, x));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'croissant',
    libelle: <>Range les cinq tailles dans l'ordre croissant, de la plus petite à la plus grande.</>,
    verifier: verifierRangement(croissant(exo.tailles)),
    placeholder: 'Ex : 1,2 < 1,25 < 1,3',
    aide: 'Sépare les nombres par le signe < ou par des espaces.',
    touches: [{ label: '<', texte: ' < ' }],
  },
  {
    type: 'expression',
    id: 'decroissant',
    libelle: <>Range maintenant les cinq longueurs de saut dans l'ordre décroissant, de la plus grande à la plus petite.</>,
    verifier: verifierRangement(decroissant(exo.sauts)),
    placeholder: 'Ex : 4,3 > 4,25 > 4,2',
    aide: 'Sépare les nombres par le signe > ou par des espaces.',
    touches: [{ label: '>', texte: ' > ' }],
  },
];

/* ===== Affichage ===== */

export default function RangerDecimaux() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const tri = croissant(exo.tailles);
  const triSauts = decroissant(exo.sauts);
  const dMax = Math.max(...exo.tailles.map((x) => x.decimales));
  const alignees = tri.map((x) => ecrire({ chiffres: x.chiffres * 10 ** (dMax - x.decimales), decimales: dMax }));

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Voici les tailles, en mètres, de cinq élèves d'une même classe, et les longueurs de leurs sauts, en
          mètres également.
        </p>
        <table className="exercice-tableau">
          <thead>
            <tr>
              <th scope="col">Élève</th>
              {exo.prenoms.map((p) => (
                <th scope="col" key={p}>
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Taille (m)</th>
              {exo.tailles.map((t, i) => (
                <td key={i}>{ecrire(t)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Saut (m)</th>
              {exo.sauts.map((s, i) => (
                <td key={i}>{ecrire(s)}</td>
              ))}
            </tr>
          </tbody>
        </table>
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
            Tailles croissantes : {tri.map(ecrire).join(' < ')}. Sauts décroissants :{' '}
            {triSauts.map(ecrire).join(' > ')}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Mettre tout le monde au même rang.</strong> Les nombres n'ont pas tous le même nombre de
              décimales. On complète avec des zéros jusqu'à {dMax} décimales, ce qui ne change aucune valeur :{' '}
              {alignees.join(' · ')}.
            </li>
            <li>
              <strong>Comparer rang par rang.</strong> Les parties entières sont toutes égales à{' '}
              {Math.floor(exo.tailles[0].chiffres / 10 ** exo.tailles[0].decimales)}. On regarde donc les
              dixièmes, puis les centièmes en cas d'égalité, et ainsi de suite.
            </li>
            <li>
              <strong>Ordre croissant.</strong> On obtient :
              <div className="exercice-formule">{tri.map(ecrire).join('  <  ')}</div>
            </li>
            <li>
              <strong>Ordre décroissant pour les sauts.</strong> C'est l'ordre inverse : on range du plus grand au
              plus petit.
              <div className="exercice-formule">{triSauts.map(ecrire).join('  >  ')}</div>
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Écris les nombres les uns sous les autres, virgules alignées : le rangement devient une simple
              lecture de colonne.
            </li>
            <li>
              Croissant veut dire « qui augmente » : on commence par le plus petit. Décroissant, l'inverse. Le
              signe pointe toujours vers le plus petit nombre.
            </li>
            <li>
              Ne te fie pas à la longueur de l'écriture : un nombre à trois décimales peut être plus petit qu'un
              nombre à une seule.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
