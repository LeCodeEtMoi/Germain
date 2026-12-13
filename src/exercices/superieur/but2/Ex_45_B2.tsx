import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { puissanceMod } from './_arithmetique.ts';
import { decomposer, generateursDe, ordreDe } from './_asymetrique.ts';

/**
 * Exercice : vérifier qu'un élément est générateur, et chiffrer le coût
 * d'une attaque exhaustive.
 *
 *   Tester toutes les puissances serait absurde. Le critère efficace passe
 *   par la factorisation de p − 1 : g est générateur si et seulement si
 *   g^((p−1)/q) ≠ 1 pour chaque facteur premier q de p − 1.
 */

/* ===== Logique ===== */

/** Des premiers dont p − 1 se factorise en deux ou trois facteurs lisibles. */
const PREMIERS = [103, 107, 127, 139, 151, 163, 167, 179, 191, 199, 211, 223, 227, 239, 251] as const;

export type Exercice = {
  p: number;
  g: number;
  /** Les aléas d'Alice et de Bob. */
  xA: number;
  xB: number;
  /** Le facteur premier de p − 1 sur lequel porte le test. */
  facteurTeste: number;
};

export function genererExercice(): Exercice {
  for (;;) {
    const p = choisir(PREMIERS);
    const facteurs = decomposer(p - 1).map(([q]) => q);
    if (facteurs.length < 2) continue;
    const gens = generateursDe(p);
    if (gens.length === 0) continue;
    return {
      p,
      g: choisir(gens),
      xA: entier(5, p - 3),
      xB: entier(5, p - 3),
      facteurTeste: choisir(facteurs),
    };
  }
}

export const facteursDePMoinsUn = (exo: Exercice) => decomposer(exo.p - 1);
export const testGenerateur = (exo: Exercice) =>
  puissanceMod(exo.g, (exo.p - 1) / exo.facteurTeste, exo.p);
export const cleAlice = (exo: Exercice) => puissanceMod(exo.g, exo.xA, exo.p);
export const cleBob = (exo: Exercice) => puissanceMod(exo.g, exo.xB, exo.p);
export const secret = (exo: Exercice) => puissanceMod(cleAlice(exo), exo.xB, exo.p);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'taille',
    libelle: (
      <>
        Combien d'éléments compte <MathTex tex={`(\\mathbb{Z}/${exo.p}\\mathbb{Z})^{\\times}`} /> ?
      </>
    ),
    attendu: exo.p - 1,
    placeholder: 'Ex : 366',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'test',
    libelle: (
      <>
        Pour vérifier que <MathTex tex={`g = ${exo.g}`} /> est un générateur, on teste les exposants{' '}
        <MathTex tex="(p-1)/q" /> pour chaque facteur premier <MathTex tex="q" /> de{' '}
        <MathTex tex="p - 1" />. Que vaut{' '}
        <MathTex tex={`${exo.g}^{${(exo.p - 1) / exo.facteurTeste}} \\bmod ${exo.p}`} /> ?
      </>
    ),
    attendu: testGenerateur(exo),
    placeholder: 'Ex : 94',
    aide: `Un entier entre 0 et ${exo.p - 1}.`,
  },
  {
    type: 'nombre',
    id: 'cle',
    libelle: (
      <>
        Alice et Bob tirent <MathTex tex={`x_A = ${exo.xA}`} /> et <MathTex tex={`x_B = ${exo.xB}`} />. Quelle
        clé commune partagent-ils à la fin du protocole ?
      </>
    ),
    attendu: secret(exo),
    placeholder: 'Ex : 158',
    aide: `Un entier entre 0 et ${exo.p - 1}.`,
  },
  {
    type: 'nombre',
    id: 'essais',
    libelle: (
      <>
        Ève attaque par recherche exhaustive sur l'exposant secret d'Alice. Combien d'exposants doit-elle
        essayer au maximum ?
      </>
    ),
    attendu: exo.p - 2,
    placeholder: 'Ex : 365',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'critere',
    libelle: (
      <>
        Pourquoi ce test suffit-il, au lieu de calculer toutes les puissances de <MathTex tex="g" /> ?
      </>
    ),
    attendu: "l'ordre de g divise p − 1 : s'il en était un diviseur strict, il diviserait l'un des (p−1)/q",
    options: melanger([
      "l'ordre de g divise p − 1 : s'il en était un diviseur strict, il diviserait l'un des (p−1)/q",
      'parce que p est premier, tout élément non nul est automatiquement générateur',
      "parce qu'il suffit de vérifier que g n'est pas un carré modulo p",
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
];

/* ===== Affichage ===== */

export default function GenerateurEtLogarithmeDiscret() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { p, g, xA, xB } = exo;
  const facteurs = facteursDePMoinsUn(exo);
  const ecriture = facteurs.map(([q, e]) => (e === 1 ? String(q) : `${q}^${e}`)).join(' × ');
  const A = cleAlice(exo);
  const B = cleBob(exo);
  const k = secret(exo);
  const tests = facteurs.map(([q]) => ({
    q,
    exposant: (p - 1) / q,
    valeur: puissanceMod(g, (p - 1) / q, p),
  }));
  const ordre = ordreDe(g, p);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Avant d'utiliser Diffie-Hellman modulo <MathTex tex={`p = ${p}`} />, il faut s'assurer que{' '}
          <MathTex tex={`g = ${g}`} /> engendre bien tout le groupe. Calculer ses {p - 1} puissances serait
          possible ici, mais impraticable sur un vrai module.
        </p>
        <p>Le critère efficace repose sur la factorisation de <MathTex tex="p - 1" /> :</p>
        <div className="exercice-formule">
          <MathTex tex="g" /> est générateur <MathTex tex="\iff" />{' '}
          <MathTex tex="g^{(p-1)/q} \not\equiv 1 \pmod p" /> pour tout facteur premier{' '}
          <MathTex tex="q" /> de <MathTex tex="p-1" />
        </div>
        <p>
          Quelques exponentiations suffisent donc, au lieu de {p - 1}.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Nombre premier p', String(p)],
          ['Factorisation de p − 1', `${p - 1} = ${ecriture}`],
          ['Candidat générateur g', String(g)],
        ]}
      />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {g} est bien un générateur de {p - 1} éléments, et la clé commune vaut {k}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La taille du groupe.</strong> {p} étant premier, tous les entiers de 1 à {p - 1} lui sont
              premiers : <MathTex tex={`(\\mathbb{Z}/${p}\\mathbb{Z})^{\\times}`} /> compte{' '}
              <strong>{p - 1}</strong> éléments.
            </li>
            <li>
              <strong>Les tests à mener.</strong> {p - 1} = {ecriture}, donc il n'y a que{' '}
              {facteurs.length} exposants à essayer :
              <pre className="exercice-code">
                {tests
                  .map((t) => `q = ${t.q}  ->  ${g}^${t.exposant} mod ${p} = ${t.valeur}`)
                  .join('\n')}
              </pre>
              Aucune de ces valeurs ne vaut 1, donc <strong>{g} est un générateur</strong>. Son ordre est bien{' '}
              {ordre}.
            </li>
            <li>
              <strong>Pourquoi ce critère suffit.</strong> L'ordre de {g} divise forcément {p - 1}. S'il ne
              valait pas {p - 1}, ce serait un diviseur strict, donc il diviserait au moins l'un des{' '}
              <MathTex tex="(p-1)/q" /> — et la puissance correspondante vaudrait 1. Comme aucune ne vaut 1,
              aucun diviseur strict ne convient : l'ordre est exactement {p - 1}.
            </li>
            <li>
              <strong>Le protocole.</strong> Alice publie{' '}
              <MathTex tex={`A \\equiv ${g}^{${xA}} \\equiv ${A}`} />, Bob publie{' '}
              <MathTex tex={`B \\equiv ${g}^{${xB}} \\equiv ${B} \\pmod{${p}}`} />. Chacun élève la valeur reçue
              à sa propre puissance secrète et obtient <strong>{k}</strong>.
            </li>
            <li>
              <strong>Le coût pour Ève.</strong> Elle doit retrouver {xA} à partir de{' '}
              <MathTex tex={`${g}^{x_A} = ${A}`} />, en essayant les exposants 1, 2, 3… Comme l'exposant est
              compris entre 1 et {p - 2}, cela fait au plus <strong>{p - 2}</strong> essais. Dérisoire ici. Pour
              un <MathTex tex="p" /> de 2048 bits, le nombre d'essais dépasse le nombre d'atomes de l'univers
              observable : c'est toute la sécurité du protocole.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              On teste les exposants <MathTex tex="(p-1)/q" />, <strong>pas</strong> les facteurs{' '}
              <MathTex tex="q" /> eux-mêmes. C'est une confusion fréquente, et elle donne des résultats sans
              rapport.
            </li>
            <li>
              Il suffit qu'<strong>une seule</strong> de ces puissances vaille 1 pour que{' '}
              <MathTex tex="g" /> ne soit pas générateur. Il faut donc toutes les vérifier avant de conclure.
            </li>
            <li>
              La recherche exhaustive n'est pas la meilleure attaque connue sur le logarithme discret — il
              existe des algorithmes bien plus rapides — mais elle donne déjà l'ordre de grandeur du travail à
              fournir.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
