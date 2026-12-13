import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, entier, melanger, useTirage, type Question } from './_commun.ts';
import { bezout, inverseModulaire, pgcd, puissanceMod } from './_arithmetique.ts';
import { decomposer, deuxPremiers } from './_asymetrique.ts';

/**
 * Exercice : la mécanique qui fait tourner RSA, sur un exemple minuscule.
 *
 *   On calcule φ(n), on inverse e modulo φ(n), puis on constate que
 *   a^(e d) et (a^e)^d redonnent a. C'est exactement l'identité sur
 *   laquelle repose le déchiffrement RSA, vue ici avant le protocole.
 */

/* ===== Logique ===== */

export type Exercice = {
  p: number;
  q: number;
  /** La base sur laquelle on teste l'identité. */
  a: number;
  /** L'exposant public. */
  e: number;
};

export function genererExercice(): Exercice {
  for (;;) {
    const [p, q] = deuxPremiers(50, 250);
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    const a = entier(2, Math.min(40, n - 2));
    if (pgcd(a, n) !== 1) continue;
    const e = entier(3, phi - 2);
    if (pgcd(e, phi) !== 1) continue;
    const d = inverseModulaire(e, phi);
    if (d === null || d === e) continue;
    // Le chiffrement doit modifier la base, sinon l'identité finale est triviale.
    if (puissanceMod(a, e, n) === a) continue;
    return { p, q, a, e };
  }
}

export const moduleN = (exo: Exercice) => exo.p * exo.q;
export const phiDeN = (exo: Exercice) => (exo.p - 1) * (exo.q - 1);
export const exposantPrive = (exo: Exercice) => inverseModulaire(exo.e, phiDeN(exo))!;
export const aPuissanceE = (exo: Exercice) => puissanceMod(exo.a, exo.e, moduleN(exo));
export const allerRetour = (exo: Exercice) =>
  puissanceMod(aPuissanceE(exo), exposantPrive(exo), moduleN(exo));

export const questions = (exo: Exercice): Question[] => {
  const n = moduleN(exo);
  const phi = phiDeN(exo);
  const d = exposantPrive(exo);
  return [
    {
      type: 'nombre',
      id: 'phi',
      libelle: (
        <>
          Avec <MathTex tex={`n = ${n}`} />, que vaut <MathTex tex="\varphi(n)" /> ?
        </>
      ),
      attendu: phi,
      placeholder: 'Ex : 64',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'd',
      libelle: (
        <>
          Calcule <MathTex tex={`d`} />, l'inverse de <MathTex tex={`e = ${exo.e}`} /> dans{' '}
          <MathTex tex="\mathbb{Z}/\varphi(n)\mathbb{Z}" />.
        </>
      ),
      attendu: d,
      placeholder: 'Ex : 29',
      aide: `Un entier entre 1 et ${phi - 1}.`,
    },
    {
      type: 'nombre',
      id: 'aE',
      libelle: (
        <>
          Calcule <MathTex tex={`${exo.a}^{${exo.e}} \\bmod ${n}`} />.
        </>
      ),
      attendu: aPuissanceE(exo),
      placeholder: 'Ex : 51',
      aide: `Un entier entre 0 et ${n - 1}.`,
    },
    {
      type: 'nombre',
      id: 'retour',
      libelle: (
        <>
          Élève ce résultat à la puissance <MathTex tex="d" /> modulo {n}. Que trouves-tu ?
        </>
      ),
      attendu: allerRetour(exo),
      placeholder: 'Ex : 9',
      aide: `Un entier entre 0 et ${n - 1}.`,
    },
    {
      type: 'choix',
      id: 'constat',
      libelle: <>Comment expliquer ce résultat ?</>,
      attendu: `e d ≡ 1 modulo φ(n), donc a^(e d) ≡ a modulo n`,
      options: melanger([
        `e d ≡ 1 modulo φ(n), donc a^(e d) ≡ a modulo n`,
        `e d ≡ 1 modulo n, donc a^(e d) ≡ a modulo n`,
        `e et d sont premiers entre eux, donc leurs puissances se compensent`,
      ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

export default function MecaniqueDeRsa() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = moduleN(exo);
  const phi = phiDeN(exo);
  const d = exposantPrive(exo);
  const aE = aPuissanceE(exo);
  const retour = allerRetour(exo);
  const produit = exo.e * d;
  const k = (produit - 1) / phi;
  const facteurs = decomposer(n)
    .map(([x, m]) => (m === 1 ? String(x) : `${x}^${m}`))
    .join(' × ');
  const bez = bezout(phi, exo.e);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Avant d'aborder le protocole RSA lui-même, il est utile d'en voir le ressort sur un exemple minuscule :
          élever un nombre à la puissance <MathTex tex="e" />, puis le résultat à la puissance{' '}
          <MathTex tex="d" />, redonne le nombre de départ.
        </p>
        <p>
          Ce n'est pas un hasard : <MathTex tex="d" /> est choisi comme l'inverse de <MathTex tex="e" /> non pas
          modulo <MathTex tex="n" />, mais modulo <MathTex tex="\varphi(n)" />. Toute la question est de
          comprendre pourquoi c'est ce module-là qui convient.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['n', `${n} = ${facteurs}`],
          ['Base a', String(exo.a)],
          ['Exposant e', String(exo.e)],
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
            <MathTex tex={`\\varphi(${n}) = ${phi}`} />, <MathTex tex={`d = ${d}`} />, et l'aller-retour redonne
            bien {retour} = a.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'indicatrice d'Euler.</strong> {n} = {facteurs}, produit de deux nombres premiers
              distincts, donc{' '}
              <MathTex tex={`\\varphi(${n}) = ${exo.p - 1} \\times ${exo.q - 1} = ${phi}`} />.
            </li>
            <li>
              <strong>L'exposant privé.</strong> On cherche <MathTex tex="d" /> tel que{' '}
              <MathTex tex={`${exo.e}\\,d \\equiv 1 \\pmod{${phi}}`} />. L'algorithme d'Euclide-Bézout donne{' '}
              {phi} × {bez.u} + {exo.e} × {bez.v} = {bez.d}, d'où <MathTex tex={`d = ${d}`} /> une fois ramené
              entre 0 et {phi - 1}. Vérification : {exo.e} × {d} = {produit} = {phi} × {k} + 1.
            </li>
            <li>
              <strong>Le chiffrement.</strong>{' '}
              <MathTex tex={`${exo.a}^{${exo.e}} \\equiv ${aE} \\pmod{${n}}`} />, obtenu par élévations au carré
              successives.
            </li>
            <li>
              <strong>Le déchiffrement.</strong>{' '}
              <MathTex tex={`${aE}^{${d}} \\equiv ${retour} \\pmod{${n}}`} /> : on retombe exactement sur la
              base de départ.
            </li>
            <li>
              <strong>Pourquoi cela fonctionne.</strong> Comme {exo.e} × {d} = {phi} × {k} + 1 :
              <div className="exercice-formule">
                <MathTex
                  tex={`a^{e d} = a^{${phi} \\times ${k} + 1} = \\left(a^{${phi}}\\right)^{${k}} \\times a \\equiv 1^{${k}} \\times a \\equiv a \\pmod{${n}}`}
                />
              </div>
              C'est le théorème d'Euler qui annule le gros paquet, et le « + 1 » restant redonne{' '}
              <MathTex tex="a" />. On voit du même coup pourquoi l'inverse doit être pris modulo{' '}
              <MathTex tex="\varphi(n)" /> : c'est l'exposant qui ramène à 1, pas le module{' '}
              <MathTex tex="n" />.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Deux modules cohabitent et on les confond facilement : <strong>les exposants</strong> se
              calculent modulo <MathTex tex="\varphi(n)" />, <strong>les nombres</strong> modulo{' '}
              <MathTex tex="n" />.
            </li>
            <li>
              L'ordre n'a pas d'importance : <MathTex tex="(a^e)^d" /> et <MathTex tex="(a^d)^e" /> valent tous
              deux <MathTex tex="a^{ed}" />. C'est ce qui permettra plus tard de signer avec la clé privée et de
              vérifier avec la clé publique.
            </li>
            <li>
              Le calcul de <MathTex tex="d" /> exige <MathTex tex="\gcd(e, \varphi(n)) = 1" />. Sans cela
              l'inverse n'existe pas, et aucun déchiffrement n'est possible.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
