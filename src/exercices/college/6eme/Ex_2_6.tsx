import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, useTirage, type Question } from './_commun.ts';
import {
  chiffreDuRang,
  decimalAleatoire,
  ecrire,
  nombreDuRang,
  partieDecimale,
  partieEntiere,
  type Decimal,
} from './_commun.ts';

/**
 * Exercice : les rangs après la virgule.
 *
 *   Q1 : le chiffre d'un rang décimal.
 *   Q2 : le nombre d'unités de ce rang — pour 12,34 le nombre de dixièmes vaut 123,
 *        parce qu'on compte aussi les dixièmes contenus dans les 12 unités.
 *   Q3 : la partie entière.
 *
 *   C'est la même distinction chiffre / nombre que pour les entiers, mais elle
 *   déroute davantage après la virgule.
 */

/* ===== Logique ===== */

const NOMS: Record<number, string> = { [-1]: 'dixièmes', [-2]: 'centièmes', [-3]: 'millièmes' };

export type Exercice = { nombre: Decimal; puissance: number };

export function genererExercice(): Exercice {
  const decimales = choisir([2, 3]);
  return {
    nombre: decimalAleatoire(choisir([1, 2]), decimales),
    puissance: choisir(decimales === 2 ? [-1, -2] : [-1, -2, -3]),
  };
}

export const questions = (exo: Exercice): Question[] => {
  const { nombre, puissance } = exo;
  const nom = NOMS[puissance];
  return [
    {
      type: 'nombre',
      id: 'chiffre',
      libelle: (
        <>
          Dans <strong>{ecrire(nombre)}</strong>, quel est le <strong>chiffre</strong> des {nom} ?
        </>
      ),
      attendu: chiffreDuRang(nombre, puissance),
      placeholder: 'Ex : 4',
      aide: 'Un seul chiffre, entre 0 et 9.',
    },
    {
      type: 'nombre',
      id: 'combien',
      libelle: (
        <>
          Dans ce même nombre, quel est le <strong>nombre</strong> de {nom} ?
        </>
      ),
      attendu: nombreDuRang(nombre, puissance),
      placeholder: 'Ex : 123',
      aide: 'Attention : ce n’est pas la même chose que la question précédente.',
    },
    {
      type: 'nombre',
      id: 'entiere',
      libelle: (
        <>
          Quelle est la <strong>partie entière</strong> de {ecrire(nombre)} ?
        </>
      ),
      attendu: partieEntiere(nombre),
      placeholder: 'Ex : 12',
      aide: 'Un nombre entier.',
    },
  ];
};

/* ===== Affichage ===== */

export default function RangsDecimaux() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { nombre, puissance } = exo;
  const nom = NOMS[puissance];
  const chiffre = chiffreDuRang(nombre, puissance);
  const combien = nombreDuRang(nombre, puissance);
  const entiere = partieEntiere(nombre);
  const apresVirgule = partieDecimale(nombre);
  const rang = -puissance; // 1 pour les dixièmes, 2 pour les centièmes…
  const paquets = 10 ** rang;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Après la virgule aussi, chaque chiffre a son rang : le premier est celui des{' '}
          <strong>dixièmes</strong>, le deuxième celui des <strong>centièmes</strong>, le troisième celui des{' '}
          <strong>millièmes</strong>.
        </p>
        <p>
          Comme pour les entiers, le <strong>chiffre</strong> d'un rang et le <strong>nombre</strong> d'unités de
          ce rang sont deux choses différentes.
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
            Dans {ecrire(nombre)} : chiffre des {nom} = {chiffre}, nombre de {nom} = {combien}, partie entière ={' '}
            {entiere}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Lire les rangs.</strong> On écrit {ecrire(nombre)} rang par rang :{' '}
              {apresVirgule
                .split('')
                .map((c, i) => `${c} (${NOMS[-(i + 1)]})`)
                .join(' · ')}
              . Le chiffre des {nom} est donc <strong>{chiffre}</strong>.
            </li>
            <li>
              <strong>Le nombre de {nom}.</strong> Ici, on compte <em>tous</em> les {nom} du nombre, y compris ceux
              qui sont cachés dans la partie entière. Une unité vaut {paquets} {nom}, donc les {entiere} unités en
              contiennent déjà {entiere} × {paquets} = {entiere * paquets}.
            </li>
            <li>
              <strong>Le calcul.</strong> Une façon simple : on déplace la virgule de {rang} rang
              {rang > 1 ? 's' : ''} vers la droite, puis on garde la partie entière. {ecrire(nombre)} devient{' '}
              {ecrire({ chiffres: nombre.chiffres, decimales: Math.max(0, nombre.decimales - rang) })}, d'où{' '}
              <strong>{combien}</strong> {nom}.
            </li>
            <li>
              <strong>La partie entière.</strong> C'est tout ce qui est écrit avant la virgule :{' '}
              <strong>{entiere}</strong>. Ce qui suit la virgule, 0,{apresVirgule}, est la partie décimale.
            </li>
          </>
        }
        conseils={
          <>
            <li>Le chiffre d'un rang est toujours un seul chiffre ; le nombre d'unités de ce rang est plus grand.</li>
            <li>
              Pour trouver le nombre de {nom}, ne regarde pas seulement après la virgule : la partie entière en
              contient aussi.
            </li>
            <li>
              Piège d'écriture : dans 0,{apresVirgule}, le 0 devant la virgule est obligatoire. On n'écrit jamais «
              ,{apresVirgule} » tout seul.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
