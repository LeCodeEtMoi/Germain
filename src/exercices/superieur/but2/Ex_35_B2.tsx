import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { indicatriceEuler, pgcd, puissanceMod } from './_arithmetique.ts';
import { decomposer, deuxPremiers } from './_asymetrique.ts';

/**
 * Exercice : le théorème d'Euler pour calculer une grande puissance à la main.
 *
 *   La chaîne de raisonnement est toujours la même :
 *     décomposer n  →  calculer φ(n)  →  diviser l'exposant par φ(n)
 *     →  ne garder que le reste.
 *
 *   L'exposant est tiré assez grand pour qu'un calcul direct soit hors de
 *   question, et le reste est forcé non nul : sans quoi la réponse serait 1
 *   et l'exercice n'apprendrait rien.
 */

/* ===== Logique ===== */

export type Exercice = {
  p: number;
  q: number;
  /** La base, premier avec n. */
  a: number;
  /** L'exposant, volontairement grand. */
  k: number;
};

export function genererExercice(): Exercice {
  for (;;) {
    const [p, q] = deuxPremiers(50, 300);
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    const a = entier(2, Math.min(30, n - 1));
    if (pgcd(a, n) !== 1) continue;
    const k = entier(3, 20) * phi + entier(1, phi - 1);
    // Un reste non nul : la réduction doit vraiment servir.
    if (k % phi === 0) continue;
    return { p, q, a, k };
  }
}

export const moduleN = (exo: Exercice) => exo.p * exo.q;
export const phi = (exo: Exercice) => (exo.p - 1) * (exo.q - 1);
export const quotient = (exo: Exercice) => Math.floor(exo.k / phi(exo));
export const reste = (exo: Exercice) => exo.k % phi(exo);
export const resultat = (exo: Exercice) => puissanceMod(exo.a, exo.k, moduleN(exo));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'petitFacteur',
    libelle: (
      <>
        {moduleN(exo)} est le produit de deux nombres premiers. Quel est le plus petit des deux ?
      </>
    ),
    attendu: exo.p,
    placeholder: 'Ex : 7',
    aide: 'Un nombre premier.',
  },
  {
    type: 'nombre',
    id: 'phi',
    libelle: (
      <>
        Que vaut <MathTex tex={`\\varphi(${moduleN(exo)})`} /> ?
      </>
    ),
    attendu: phi(exo),
    placeholder: 'Ex : 60',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'reste',
    libelle: (
      <>
        Effectue la division euclidienne de {exo.k} par <MathTex tex={`\\varphi(${moduleN(exo)})`} />. Quel est
        le <strong>reste</strong> ?
      </>
    ),
    attendu: reste(exo),
    placeholder: 'Ex : 5',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'resultat',
    libelle: (
      <>
        Déduis-en <MathTex tex={`${exo.a}^{${exo.k}} \\bmod ${moduleN(exo)}`} />.
      </>
    ),
    attendu: resultat(exo),
    placeholder: 'Ex : 23',
    aide: `Un entier entre 0 et ${moduleN(exo) - 1}.`,
  },
];

/* ===== Affichage ===== */

export default function TheoremeDEuler() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = moduleN(exo);
  const f = phi(exo);
  const q = quotient(exo);
  const r = reste(exo);
  const res = resultat(exo);
  const facteurs = decomposer(n)
    .map(([x, e]) => (e === 1 ? String(x) : `${x}^${e}`))
    .join(' × ');
  const verifPhi = indicatriceEuler(n);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Calculer <MathTex tex={`${exo.a}^{${exo.k}}`} /> directement est hors de portée : le nombre aurait des
          centaines de chiffres. Le théorème d'Euler permet pourtant d'en obtenir le reste modulo {n} en
          quelques lignes.
        </p>
        <div className="exercice-formule">
          Si <MathTex tex="\gcd(a, n) = 1" />, alors <MathTex tex="a^{\varphi(n)} \equiv 1 \pmod{n}" />
        </div>
        <p>
          L'idée : tout paquet de <MathTex tex="\varphi(n)" /> facteurs se simplifie en 1. Il suffit donc de
          savoir combien de paquets entiers tiennent dans l'exposant — et surtout ce qu'il en reste.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Base', String(exo.a)],
          ['Exposant', String(exo.k)],
          ['Module', String(n)],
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
            {n} = {facteurs}, <MathTex tex={`\\varphi(${n}) = ${f}`} />, le reste vaut {r}, et{' '}
            {exo.a}
            <sup>{exo.k}</sup> ≡ {res} (mod {n}).
          </p>
        }
        correction={
          <>
            <li>
              <strong>Décomposer le module.</strong> {n} = <strong>{facteurs}</strong>. Les deux facteurs sont
              premiers, ce qui va rendre le calcul de <MathTex tex="\varphi" /> immédiat.
            </li>
            <li>
              <strong>Calculer <MathTex tex="\varphi(n)" />.</strong> Pour un produit de deux premiers
              distincts,{' '}
              <MathTex tex={`\\varphi(pq) = (p-1)(q-1) = ${exo.p - 1} \\times ${exo.q - 1} = ${f}`} />. (Un
              décompte direct des entiers premiers avec {n} donne bien {verifPhi}.)
            </li>
            <li>
              <strong>Vérifier l'hypothèse.</strong> Le théorème exige que {exo.a} soit premier avec {n}. C'est
              le cas ici, puisque {exo.a} n'est divisible ni par {exo.p} ni par {exo.q}. Sans cette condition,
              rien de ce qui suit ne serait valable.
            </li>
            <li>
              <strong>Diviser l'exposant.</strong> {exo.k} = {f} × {q} + {r}. Donc
              <div className="exercice-formule">
                <MathTex
                  tex={`${exo.a}^{${exo.k}} = \\left(${exo.a}^{${f}}\\right)^{${q}} \\times ${exo.a}^{${r}} \\equiv 1^{${q}} \\times ${exo.a}^{${r}} \\equiv ${exo.a}^{${r}} \\pmod{${n}}`}
                />
              </div>
              C'est tout l'intérêt du théorème : l'exposant {exo.k} se ramène à {r}.
            </li>
            <li>
              <strong>Finir le calcul.</strong> Il reste à évaluer{' '}
              <MathTex tex={`${exo.a}^{${r}} \\bmod ${n}`} />, ce qui se fait par élévations au carré
              successives : <strong>{res}</strong>.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              C'est le <strong>reste</strong> qui sert, pas le quotient. Le quotient ne fait que compter les
              paquets qui disparaissent.
            </li>
            <li>
              Vérifie toujours que <MathTex tex="\gcd(a, n) = 1" /> avant d'appliquer le théorème. Si la base
              partage un facteur avec le module, la conclusion tombe.
            </li>
            <li>
              Pour calculer <MathTex tex={`${exo.a}^{${r}}`} /> modulo {n} sans calculatrice, procède par
              carrés : <MathTex tex="a^2" />, puis <MathTex tex="a^4" />, puis <MathTex tex="a^8" />… en
              réduisant à chaque étape. Jamais plus de quelques multiplications.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
