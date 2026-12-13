import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, entier, melanger, useTirage, type Question } from './_commun.ts';
import { bezout, inverseModulaire, pgcd } from './_arithmetique.ts';
import { decomposer, deuxPremiers } from './_asymetrique.ts';

/**
 * Exercice : choisir un exposant public valide.
 *
 *   Dans RSA, n'importe quel e ne convient pas : il lui faut un inverse
 *   modulo φ(n), donc être premier avec φ(n). L'exercice met côte à côte un
 *   candidat valide et deux candidats qui ne le sont pas, puis fait calculer
 *   l'inverse du bon par Euclide-Bézout.
 *
 *   La dernière question demande ce qui se passe concrètement si l'on force
 *   un mauvais e : non pas « ça ne marche pas », mais « aucun d n'existe ».
 */

/* ===== Logique ===== */

export type Exercice = {
  p: number;
  q: number;
  /** Le candidat valide. */
  bon: number;
  /** Deux candidats non premiers avec φ(n). */
  mauvais: [number, number];
};

export function genererExercice(): Exercice {
  for (;;) {
    const [p, q] = deuxPremiers(100, 600);
    const phi = (p - 1) * (q - 1);

    const valides: number[] = [];
    const invalides: number[] = [];
    for (let e = 3; e < Math.min(phi, 60); e++) {
      if (pgcd(e, phi) === 1) valides.push(e);
      else invalides.push(e);
    }
    if (valides.length === 0 || invalides.length < 2) continue;

    const bon = valides[entier(0, valides.length - 1)];
    const deuxMauvais = melanger(invalides).slice(0, 2);
    return { p, q, bon, mauvais: [deuxMauvais[0], deuxMauvais[1]] };
  }
}

export const moduleN = (exo: Exercice) => exo.p * exo.q;
export const phiDeN = (exo: Exercice) => (exo.p - 1) * (exo.q - 1);
export const exposantPrive = (exo: Exercice) => inverseModulaire(exo.bon, phiDeN(exo))!;

export const questions = (exo: Exercice): Question[] => {
  const phi = phiDeN(exo);
  const candidats = melanger([exo.bon, exo.mauvais[0], exo.mauvais[1]]);
  return [
    {
      type: 'nombre',
      id: 'phi',
      libelle: (
        <>
          Que vaut <MathTex tex={`\\varphi(${moduleN(exo)})`} /> ?
        </>
      ),
      attendu: phi,
      placeholder: 'Ex : 120',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'choix',
      libelle: (
        <>
          Parmi ces trois candidats, lequel peut servir d'exposant public <MathTex tex="e" /> ?
        </>
      ),
      attendu: String(exo.bon),
      enLigne: true,
      options: candidats.map((e) => ({ valeur: String(e), contenu: <>{e}</> })),
    },
    {
      type: 'nombre',
      id: 'pgcd',
      libelle: (
        <>
          Que vaut <MathTex tex={`\\gcd(${exo.mauvais[0]}, \\varphi(n))`} /> ?
        </>
      ),
      attendu: pgcd(exo.mauvais[0], phi),
      placeholder: 'Ex : 4',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'd',
      libelle: (
        <>
          Calcule l'exposant privé <MathTex tex="d" /> associé au candidat valide.
        </>
      ),
      attendu: exposantPrive(exo),
      placeholder: 'Ex : 77',
      aide: `Un entier entre 1 et ${phi - 1}.`,
    },
    {
      type: 'choix',
      id: 'consequence',
      libelle: (
        <>
          Que se passe-t-il si l'on choisit malgré tout <MathTex tex={`e = ${exo.mauvais[0]}`} /> ?
        </>
      ),
      attendu: "aucun d n'existe : le déchiffrement est impossible",
      options: melanger([
        "aucun d n'existe : le déchiffrement est impossible",
        'le chiffrement devient simplement moins sûr',
        'il faut alors chiffrer deux fois de suite',
      ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

export default function ChoisirUnExposantPublic() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = moduleN(exo);
  const phi = phiDeN(exo);
  const d = exposantPrive(exo);
  const bez = bezout(phi, exo.bon);
  const g0 = pgcd(exo.mauvais[0], phi);
  const g1 = pgcd(exo.mauvais[1], phi);
  const facteurs = decomposer(n)
    .map(([x, m]) => (m === 1 ? String(x) : `${x}^${m}`))
    .join(' × ');
  const produit = exo.bon * d;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Dans RSA, la clé publique est un couple <MathTex tex="(n, e)" />. Le module{' '}
          <MathTex tex="n" /> est le produit de deux nombres premiers, mais l'exposant{' '}
          <MathTex tex="e" /> ne se choisit pas librement : il doit posséder un inverse modulo{' '}
          <MathTex tex="\varphi(n)" />, faute de quoi la clé privée n'existe pas.
        </p>
        <div className="exercice-formule">
          <MathTex tex="d" /> existe <MathTex tex="\iff" /> <MathTex tex="\gcd(e, \varphi(n)) = 1" />
        </div>
        <p>
          C'est une conséquence directe du théorème de Bézout : <MathTex tex="e" /> est inversible modulo{' '}
          <MathTex tex="\varphi(n)" /> exactement quand on peut écrire{' '}
          <MathTex tex="u\,\varphi(n) + v\,e = 1" />, et le <MathTex tex="v" /> obtenu est alors l'inverse
          cherché.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['n', `${n} = ${facteurs}`],
          ['Candidats pour e', `${exo.bon}, ${exo.mauvais[0]}, ${exo.mauvais[1]}`],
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
            <MathTex tex={`\\varphi(${n}) = ${phi}`} /> ; seul {exo.bon} convient, et son inverse vaut{' '}
            {d}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'indicatrice.</strong> {n} = {facteurs}, donc{' '}
              <MathTex tex={`\\varphi(${n}) = ${exo.p - 1} \\times ${exo.q - 1} = ${phi}`} />.
            </li>
            <li>
              <strong>Trier les candidats.</strong> On calcule le pgcd de chacun avec {phi} :
              <pre className="exercice-code">
                {`gcd(${exo.bon}, ${phi}) = 1   -> convient\n` +
                  `gcd(${exo.mauvais[0]}, ${phi}) = ${g0}   -> à écarter\n` +
                  `gcd(${exo.mauvais[1]}, ${phi}) = ${g1}   -> à écarter`}
              </pre>
              Seul <strong>{exo.bon}</strong> est premier avec {phi}.
            </li>
            <li>
              <strong>Pourquoi les autres échouent.</strong> Si{' '}
              <MathTex tex={`\\gcd(e, \\varphi(n)) = g > 1`} />, alors tout multiple de{' '}
              <MathTex tex="e" /> modulo <MathTex tex="\varphi(n)" /> reste multiple de{' '}
              <MathTex tex="g" /> : la valeur 1 est hors d'atteinte. Aucune équation{' '}
              <MathTex tex="e d \equiv 1" /> n'a de solution.
            </li>
            <li>
              <strong>Calculer l'inverse.</strong> Euclide-Bézout appliqué à {phi} et {exo.bon} donne{' '}
              {phi} × {bez.u} + {exo.bon} × {bez.v} = 1. L'exposant privé est donc{' '}
              <MathTex tex={`d = ${bez.v} \\equiv ${d} \\pmod{${phi}}`} />. Vérification :{' '}
              {exo.bon} × {d} = {produit} = {phi} × {(produit - 1) / phi} + 1.
            </li>
            <li>
              <strong>La conséquence pratique.</strong> Avec{' '}
              <MathTex tex={`e = ${exo.mauvais[0]}`} />, on pourrait encore chiffrer — l'opération{' '}
              <MathTex tex="m^e \bmod n" /> a toujours un sens — mais{' '}
              <strong>aucun exposant ne permettrait de revenir en arrière</strong>. Le message serait perdu,
              pour le destinataire légitime comme pour tout le monde.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              La condition porte sur <MathTex tex="\varphi(n)" />, <strong>pas</strong> sur{' '}
              <MathTex tex="n" />. Un exposant premier avec {n} mais pas avec {phi} ne convient pas.
            </li>
            <li>
              En pratique on choisit souvent <MathTex tex="e = 65537" /> : il est premier, donc presque toujours
              premier avec <MathTex tex="\varphi(n)" />, et sa forme binaire rend l'exponentiation rapide.
            </li>
            <li>
              Un pgcd différent de 1 ne rend pas le chiffrement « moins sûr » : il le rend{' '}
              <strong>irréversible</strong>. C'est une erreur de construction, pas une faiblesse.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
