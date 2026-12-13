import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, melanger, useTirage, type Question } from './_commun.ts';
import { deuxPremiers, retrouverPQ } from './_asymetrique.ts';

/**
 * Exercice : connaître φ(n), c'est connaître p et q.
 *
 *   La somme p + q se lit dans n − φ(n) + 1, le produit vaut n : p et q sont
 *   donc les racines de X² − S X + n. L'exercice conduit ce calcul pas à pas,
 *   puis en tire la conclusion de sécurité — publier φ(n) reviendrait à
 *   publier la clé privée.
 */

/* ===== Logique ===== */

export type Exercice = { p: number; q: number };

export function genererExercice(): Exercice {
  for (;;) {
    const [p, q] = deuxPremiers(1000, 5000);
    // Un discriminant raisonnable à extraire à la main.
    if (q - p < 4 || q - p > 70) continue;
    return { p, q };
  }
}

export const moduleN = (exo: Exercice) => exo.p * exo.q;
export const phiDeN = (exo: Exercice) => (exo.p - 1) * (exo.q - 1);
export const somme = (exo: Exercice) => exo.p + exo.q;
export const difference = (exo: Exercice) => exo.q - exo.p;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'somme',
    libelle: (
      <>
        On connaît <MathTex tex={`n = ${moduleN(exo)}`} /> et{' '}
        <MathTex tex={`\\varphi(n) = ${phiDeN(exo)}`} />. Que vaut <MathTex tex="p + q" /> ?
      </>
    ),
    attendu: somme(exo),
    placeholder: 'Ex : 268',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'difference',
    libelle: <>En déduire <MathTex tex="q - p" /> (avec <MathTex tex="p < q" />).</>,
    attendu: difference(exo),
    placeholder: 'Ex : 18',
    aide: 'Un nombre entier positif.',
  },
  {
    type: 'nombre',
    id: 'p',
    libelle: <>Quel est le plus petit des deux facteurs premiers ?</>,
    attendu: exo.p,
    placeholder: 'Ex : 29',
    aide: 'Un nombre premier.',
  },
  {
    type: 'nombre',
    id: 'q',
    libelle: <>Et le plus grand ?</>,
    attendu: exo.q,
    placeholder: 'Ex : 47',
    aide: 'Un nombre premier.',
  },
  {
    type: 'choix',
    id: 'consequence',
    libelle: <>Que faut-il en conclure pour la sécurité de RSA ?</>,
    attendu: 'φ(n) doit rester secret, au même titre que p et q',
    options: melanger([
      'φ(n) doit rester secret, au même titre que p et q',
      'φ(n) peut être publié, puisqu’il ne donne pas d’accès direct à d',
      'seule la clé privée d doit rester secrète',
    ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
  },
];

/* ===== Affichage ===== */

export default function RetrouverPEtQ() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = moduleN(exo);
  const phi = phiDeN(exo);
  const s = somme(exo);
  const diff = difference(exo);
  const delta = s * s - 4 * n;
  const verif = retrouverPQ(n, phi)!;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans RSA, la sécurité repose sur l'impossibilité pratique de factoriser{' '}
          <MathTex tex="n" />. Mais factoriser <MathTex tex="n" /> et connaître{' '}
          <MathTex tex="\varphi(n)" /> sont deux problèmes <strong>équivalents</strong> : qui sait l'un sait
          l'autre, et presque sans calcul.
        </p>
        <p>
          En effet, lorsque <MathTex tex="n = pq" /> avec <MathTex tex="p" /> et <MathTex tex="q" /> premiers
          distincts :
        </p>
        <div className="exercice-formule">
          <MathTex tex="\varphi(n) = (p-1)(q-1) = pq - p - q + 1 = n - (p + q) + 1" />
        </div>
        <p>
          La somme <MathTex tex="p + q" /> s'en déduit immédiatement, et le produit vaut{' '}
          <MathTex tex="n" /> : il ne reste plus qu'à résoudre.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['n', String(n)],
          ['φ(n)', String(phi)],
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
            {n} = {verif[0]} × {verif[1]}, obtenu en quelques lignes à partir de φ(n) seul.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La somme.</strong> De <MathTex tex="\varphi(n) = n - (p+q) + 1" /> on tire{' '}
              <MathTex tex="p + q = n - \varphi(n) + 1" />, soit {n} − {phi} + 1 ={' '}
              <strong>{s}</strong>.
            </li>
            <li>
              <strong>La différence.</strong> L'identité{' '}
              <MathTex tex="(q-p)^2 = (p+q)^2 - 4pq" /> donne {s}² − 4 × {n} = {delta}, dont la racine carrée
              est <strong>{diff}</strong>. On vérifie que {diff}² = {diff * diff} = {delta} : le carré est
              parfait, comme attendu.
            </li>
            <li>
              <strong>Les deux facteurs.</strong> Connaissant la somme et la différence, on conclut :
              <div className="exercice-formule">
                <MathTex
                  tex={`p = \\dfrac{${s} - ${diff}}{2} = ${exo.p} \\qquad q = \\dfrac{${s} + ${diff}}{2} = ${exo.q}`}
                />
              </div>
              Vérification : {exo.p} × {exo.q} = {n}.
            </li>
            <li>
              <strong>Une autre route, équivalente.</strong> <MathTex tex="p" /> et <MathTex tex="q" /> sont les
              racines de <MathTex tex={`X^2 - ${s}X + ${n}`} />. Le discriminant vaut {delta}, et l'on retombe
              exactement sur les mêmes valeurs.
            </li>
            <li>
              <strong>La conséquence.</strong> Tout ce calcul tient en trois lignes, quel que soit le nombre de
              chiffres de <MathTex tex="n" />. Divulguer <MathTex tex="\varphi(n)" /> revient donc à divulguer
              la factorisation, donc la clé privée : <strong>φ(n) est aussi secret que p et q</strong>. Seuls{' '}
              <MathTex tex="n" /> et <MathTex tex="e" /> peuvent être publiés.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Développer <MathTex tex="(p-1)(q-1)" /> est le point de départ : c'est là qu'apparaît la somme{' '}
              <MathTex tex="p+q" />, et elle seule manquait.
            </li>
            <li>
              La racine de <MathTex tex="(p+q)^2 - 4pq" /> est toujours un entier ici, puisque{' '}
              <MathTex tex="p" /> et <MathTex tex="q" /> le sont. Si tu ne tombes pas sur un carré parfait,
              reprends la somme.
            </li>
            <li>
              Retiens la hiérarchie : <MathTex tex="n" /> et <MathTex tex="e" /> sont publics ;{' '}
              <MathTex tex="p" />, <MathTex tex="q" />, <MathTex tex="\varphi(n)" /> et{' '}
              <MathTex tex="d" /> sont quatre formes d'un même secret.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
