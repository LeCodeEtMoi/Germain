import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, entier, useTirage, type Question } from './_commun.ts';
import { bezout } from './_arithmetique.ts';
import { genererRsa, messageRsa, rsaChiffrer, rsaDechiffrer, type CleRsa } from './_asymetrique.ts';

/**
 * Exercice : chiffrer et déchiffrer avec RSA.
 *
 *   Le parcours complet du protocole sur un petit module : chiffrer un
 *   message, retrouver la clé privée, déchiffrer un cryptogramme reçu.
 *
 *   La dernière question porte sur une valeur supérieure à n : elle ne peut
 *   être ni un chiffré ni un clair, puisque tous les restes modulo n sont
 *   inférieurs à n. C'est une vérification que les élèves oublient.
 */

/* ===== Logique ===== */

export type Exercice = {
  cle: CleRsa;
  /** Le message à chiffrer. */
  m: number;
  /** Un cryptogramme reçu, à déchiffrer. */
  c: number;
  /** Une valeur trop grande pour être un reste modulo n. */
  intrus: number;
};

export function genererExercice(): Exercice {
  const cle = genererRsa(200, 700);
  const m = messageRsa(cle, 10);
  const clairRecu = messageRsa(cle, 10);
  return {
    cle,
    m,
    c: rsaChiffrer(clairRecu, cle),
    intrus: cle.n + entier(3, 120),
  };
}

export const chiffre = (exo: Exercice) => rsaChiffrer(exo.m, exo.cle);
export const dechiffre = (exo: Exercice) => rsaDechiffrer(exo.c, exo.cle);

export const questions = (exo: Exercice): Question[] => {
  const { n, e, d } = exo.cle;
  return [
    {
      type: 'nombre',
      id: 'chiffrer',
      libelle: (
        <>
          La clé publique est <MathTex tex={`(n, e) = (${n}, ${e})`} />. Quel est le chiffré du message{' '}
          <MathTex tex={`M = ${exo.m}`} /> ?
        </>
      ),
      attendu: chiffre(exo),
      placeholder: 'Ex : 142',
      aide: `Un entier entre 0 et ${n - 1}.`,
    },
    {
      type: 'nombre',
      id: 'phi',
      libelle: (
        <>
          Que vaut <MathTex tex={`\\varphi(${n})`} /> ?
        </>
      ),
      attendu: exo.cle.phi,
      placeholder: 'Ex : 288',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'cle',
      libelle: <>Quelle est la clé privée <MathTex tex="d" /> ?</>,
      attendu: d,
      placeholder: 'Ex : 59',
      aide: `Un entier entre 1 et ${exo.cle.phi - 1}.`,
    },
    {
      type: 'nombre',
      id: 'dechiffrer',
      libelle: (
        <>
          Déchiffre le cryptogramme <MathTex tex={`C = ${exo.c}`} />.
        </>
      ),
      attendu: dechiffre(exo),
      placeholder: 'Ex : 100',
      aide: `Un entier entre 0 et ${n - 1}.`,
    },
    {
      type: 'choix',
      id: 'intrus',
      libelle: (
        <>
          La valeur <strong>{exo.intrus}</strong> peut-elle être le chiffré d'un message par cette clé publique ?
        </>
      ),
      attendu: `non, car ${exo.intrus} dépasse n = ${n}`,
      options: [
        { valeur: `non, car ${exo.intrus} dépasse n = ${n}`, contenu: <>non, car {exo.intrus} dépasse n = {n}</> },
        { valeur: 'oui, tout entier peut être un chiffré', contenu: <>oui, tout entier peut être un chiffré</> },
        {
          valeur: `non, car ${exo.intrus} n'est pas premier avec n`,
          contenu: <>non, car {exo.intrus} n'est pas premier avec n</>,
        },
      ],
    },
  ];
};

/* ===== Affichage ===== */

export default function ChiffrementRsa() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { p, q, n, phi, e, d } = exo.cle;
  const c = chiffre(exo);
  const clair = dechiffre(exo);
  const bez = bezout(phi, e);
  const produit = e * d;
  // Les étapes de l'exponentiation rapide, pour montrer qu'elle tient à la main.
  const carres: string[] = [];
  let base = exo.m % n;
  let reste = e;
  let acc = 1;
  while (reste > 0) {
    if (reste % 2 === 1) acc = (acc * base) % n;
    carres.push(`${base}`);
    base = (base * base) % n;
    reste = Math.floor(reste / 2);
  }

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          RSA repose sur deux exposants inverses l'un de l'autre modulo{' '}
          <MathTex tex="\varphi(n)" />. Chiffrer, c'est élever à la puissance <MathTex tex="e" /> ; déchiffrer,
          élever à la puissance <MathTex tex="d" />. Les deux opérations se font modulo{' '}
          <MathTex tex="n" />.
        </p>
        <div className="exercice-formule">
          <MathTex tex="C \equiv M^e \pmod n" /> et <MathTex tex="M \equiv C^d \pmod n" />
        </div>
        <p>
          Ici le module est minuscule, ce qui permet de tout mener à la main : dans la réalité,{' '}
          <MathTex tex="n" /> compte plusieurs centaines de chiffres, et c'est la difficulté de le factoriser
          qui protège <MathTex tex="d" />.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Clé publique', `(${n} ; ${e})`],
          ['Message à chiffrer', String(exo.m)],
          ['Cryptogramme reçu', String(exo.c)],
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
            {exo.m} se chiffre en {c}, la clé privée vaut {d}, et {exo.c} se déchiffre en {clair}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Chiffrer.</strong>{' '}
              <MathTex tex={`C \\equiv ${exo.m}^{${e}} \\pmod{${n}}`} />. On procède par élévations au carré
              successives plutôt que par {e} multiplications :
              <pre className="exercice-code">
                {`carrés successifs modulo ${n} : ${carres.join(', ')}\n` +
                  `exposant ${e} en binaire : ${e.toString(2)}\n` +
                  `résultat : C = ${c}`}
              </pre>
            </li>
            <li>
              <strong>Factoriser n.</strong> {n} = {p} × {q}, donc{' '}
              <MathTex tex={`\\varphi(${n}) = ${p - 1} \\times ${q - 1} = ${phi}`} />. C'est l'étape que
              l'attaquant ne peut pas franchir quand {n} est grand — ici elle est immédiate.
            </li>
            <li>
              <strong>La clé privée.</strong> On inverse {e} modulo {phi} par Euclide-Bézout :{' '}
              {phi} × {bez.u} + {e} × {bez.v} = 1, d'où <MathTex tex={`d = ${d}`} />. Vérification :{' '}
              {e} × {d} = {produit} = {phi} × {(produit - 1) / phi} + 1.
            </li>
            <li>
              <strong>Déchiffrer.</strong>{' '}
              <MathTex tex={`M \\equiv ${exo.c}^{${d}} \\equiv ${clair} \\pmod{${n}}`} />, par la même méthode
              des carrés successifs.
            </li>
            <li>
              <strong>Le cas de {exo.intrus}.</strong> Un chiffré est un <em>reste</em> de la division par{' '}
              {n} : il est donc toujours compris entre 0 et {n - 1}. Comme {exo.intrus} dépasse{' '}
              {n}, ce ne peut être ni un chiffré ni un clair valide — et la question du déchiffrement ne se pose
              même pas. Le même raisonnement vaut pour la clé privée : elle produit elle aussi des restes
              modulo {n}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              N'essaie jamais de calculer <MathTex tex="M^e" /> en entier avant de réduire : le nombre
              exploserait. Réduis modulo {n} <strong>à chaque étape</strong>.
            </li>
            <li>
              Les exposants vivent modulo <MathTex tex="\varphi(n)" />, les messages modulo{' '}
              <MathTex tex="n" />. Inverser {e} modulo {n} donnerait un nombre parfaitement inutile.
            </li>
            <li>
              Avant tout calcul, vérifie que le nombre donné est bien inférieur à {n}. C'est gratuit et cela
              évite de chercher une réponse à une question qui n'en a pas.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
