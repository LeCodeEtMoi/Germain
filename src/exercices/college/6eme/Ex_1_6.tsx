import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { chiffreDuRang, dec, enLettres, nombreDuRang } from './_commun.ts';

/** Les rangs d'un entier, du plus petit au plus grand : l'indice est la puissance de 10. */
const NOMS = ['unités', 'dizaines', 'centaines', 'unités de mille', 'dizaines de mille'];

/**
 * Exercice : lire et écrire les nombres entiers.
 *
 *   Q1 : passer de l'écriture en lettres à l'écriture en chiffres.
 *   Q2 : le CHIFFRE d'un rang (un seul chiffre, lu dans l'écriture).
 *   Q3 : le NOMBRE d'unités de ce rang (tout ce qui est à gauche, ce rang compris).
 *
 *   Q2 et Q3 portent sur le même rang : c'est la confusion la plus fréquente
 *   de l'année, et les voir côte à côte est le meilleur moyen de la lever.
 */

/* ===== Logique ===== */

/** 123456 → « 123 456 » (espace fine insécable remplacée par une espace simple). */
const espacer = (n: number) => n.toLocaleString('fr-FR').replace(/\s/g, ' ');

export type Exercice = { aEcrire: number; etudie: number; puissance: number };

export function genererExercice(): Exercice {
  return {
    // Un nombre à 4 ou 5 chiffres pour l'écriture en lettres.
    aEcrire: entier(1000, 99999),
    // Un autre nombre, et un rang qui n'est ni le premier ni le dernier chiffre.
    etudie: entier(10000, 999999),
    puissance: choisir([1, 2, 3, 4]),
  };
}

export const questions = (exo: Exercice): Question[] => {
  const nombre = dec(exo.etudie, 0);
  const nomRang = NOMS[exo.puissance];
  return [
    {
      type: 'nombre',
      id: 'chiffres',
      libelle: (
        <>
          Écris en chiffres le nombre : <strong>{enLettres(exo.aEcrire)}</strong>.
        </>
      ),
      attendu: exo.aEcrire,
      placeholder: 'Ex : 3402',
      aide: 'Un nombre entier, sans espace ni virgule.',
    },
    {
      type: 'nombre',
      id: 'chiffre',
      libelle: (
        <>
          Dans <strong>{exo.etudie.toLocaleString('fr-FR').replace(/ | /g, ' ')}</strong>, quel est le{' '}
          <strong>chiffre</strong> des {nomRang} ?
        </>
      ),
      attendu: chiffreDuRang(nombre, exo.puissance),
      placeholder: 'Ex : 7',
      aide: 'Un seul chiffre, entre 0 et 9.',
    },
    {
      type: 'nombre',
      id: 'nombre',
      libelle: (
        <>
          Dans ce même nombre, quel est le <strong>nombre</strong> de {nomRang} ?
        </>
      ),
      attendu: nombreDuRang(nombre, exo.puissance),
      placeholder: 'Ex : 47',
      aide: 'Attention : ce n’est pas la même chose que la question précédente.',
    },
  ];
};

/* ===== Affichage ===== */

export default function LireEcrireEntiers() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const nombre = dec(exo.etudie, 0);
  const nomRang = NOMS[exo.puissance];
  const chiffre = chiffreDuRang(nombre, exo.puissance);
  const combien = nombreDuRang(nombre, exo.puissance);
  const texte = String(exo.etudie);
  const positionDepuisGauche = texte.length - exo.puissance; // nombre de chiffres à garder à gauche

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans un nombre entier, chaque chiffre a une place, et cette place lui donne sa valeur. De droite à
          gauche : les unités, les dizaines, les centaines, les unités de mille, les dizaines de mille…
        </p>
        <p>
          Deux questions se ressemblent mais ne veulent pas dire la même chose : le <strong>chiffre</strong> d'un
          rang, et le <strong>nombre</strong> d'unités de ce rang.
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
            {enLettres(exo.aEcrire)} s'écrit {espacer(exo.aEcrire)}, et dans {espacer(exo.etudie)} le chiffre des{' '}
            {nomRang} est {chiffre} tandis que le nombre de {nomRang} est {combien}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>De l'écriture en lettres aux chiffres.</strong> On découpe à « mille » :{' '}
              il y a {espacer(Math.floor(exo.aEcrire / 1000))} fois mille, puis {exo.aEcrire % 1000}. On écrit
              donc <strong>{espacer(exo.aEcrire)}</strong>.
            </li>
            <li>
              <strong>Le chiffre des {nomRang}.</strong> On compte les rangs en partant de la droite :{' '}
              {texte
                .split('')
                .map((c, i) => `${c} (${NOMS[texte.length - 1 - i]})`)
                .join(' · ')}
              . Le chiffre des {nomRang} est donc <strong>{chiffre}</strong> : c'est un seul chiffre.
            </li>
            <li>
              <strong>Le nombre de {nomRang}.</strong> Ici on ne lit pas un chiffre, on compte combien de paquets de{' '}
              {espacer(10 ** exo.puissance)} tiennent dans le nombre. Il suffit de garder tous les chiffres à
              gauche, celui des {nomRang} compris : on cache les {exo.puissance} dernier
              {exo.puissance > 1 ? 's' : ''} chiffre{exo.puissance > 1 ? 's' : ''} de {espacer(exo.etudie)}, et il
              reste <strong>{combien}</strong>.
            </li>
            <li>
              <strong>Pour le vérifier.</strong> {combien} × {espacer(10 ** exo.puissance)} ={' '}
              {espacer(combien * 10 ** exo.puissance)}, et il reste {espacer(exo.etudie - combien * 10 ** exo.puissance)}{' '}
              à ajouter pour retrouver {espacer(exo.etudie)}. On a bien {combien} paquets complets de{' '}
              {espacer(10 ** exo.puissance)}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Le <strong>chiffre</strong> d'un rang est toujours un seul chiffre (de 0 à 9). Le{' '}
              <strong>nombre</strong> d'unités de ce rang est presque toujours plus grand.
            </li>
            <li>
              Astuce pour le nombre de {nomRang} : pose ton doigt sur le chiffre des {nomRang} et lis tout ce qui est
              à gauche, ton doigt compris — ici les {positionDepuisGauche} premiers chiffres.
            </li>
            <li>
              Pour écrire un grand nombre en chiffres, sépare les milliers par un espace : {espacer(exo.etudie)} se
              lit plus facilement que {exo.etudie}.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
