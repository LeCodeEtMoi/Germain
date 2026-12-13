import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, melanger, useTirage, type Question } from './_commun.ts';
import { moduleCommun, puissanceRelative, type ModuleCommun } from './_asymetrique.ts';

/**
 * Exercice : l'attaque RSA par module commun.
 *
 *   Deux utilisateurs partagent le module n mais ont des exposants publics
 *   différents et premiers entre eux. Bézout donne u et v tels que
 *   u e_A + v e_B = 1, et alors c_A^u × c_B^v ≡ m : le message tombe sans
 *   qu'aucune clé privée n'ait été cassée.
 *
 *   L'exposant négatif est traité explicitement — c'est là que le calcul
 *   se joue vraiment.
 */

/* ===== Logique ===== */

export type Exercice = { donnees: ModuleCommun };

export function genererExercice(): Exercice {
  return { donnees: moduleCommun() };
}

/** u est normalisé entre 1 et eB − 1 : c'est donc toujours v qui est négatif. */
export const chiffreAssocie = (exo: Exercice) => exo.donnees.cB;
export const inverseNecessaire = (exo: Exercice) =>
  puissanceRelative(exo.donnees.cB, -1, exo.donnees.n);

export const questions = (exo: Exercice): Question[] => {
  const { n, eA, eB, cA, cB, u, v, m } = exo.donnees;
  return [
    {
      type: 'nombre',
      id: 'u',
      libelle: (
        <>
          On cherche deux entiers relatifs <MathTex tex="u" /> et <MathTex tex="v" /> tels que{' '}
          <MathTex tex={`${eA}\\,u + ${eB}\\,v = 1`} />, avec <MathTex tex="u" /> compris entre 1 et{' '}
          {eB - 1}. Que vaut <MathTex tex="u" /> ?
        </>
      ),
      attendu: u,
      placeholder: 'Ex : 5',
      aide: `Un entier entre 1 et ${eB - 1}.`,
    },
    {
      type: 'nombre',
      id: 'v',
      libelle: <>Et <MathTex tex="v" /> ?</>,
      attendu: v,
      placeholder: 'Ex : -3',
      aide: 'Un entier relatif : il sera négatif.',
    },
    {
      type: 'nombre',
      id: 'inverse',
      libelle: (
        <>
          L'exposant <MathTex tex="v" /> est négatif : il faudra donc inverser{' '}
          <MathTex tex="c_B" />. Que vaut l'inverse de {cB} modulo {n} ?
        </>
      ),
      attendu: inverseNecessaire(exo),
      placeholder: 'Ex : 214',
      aide: `Un entier entre 0 et ${n - 1}.`,
    },
    {
      type: 'nombre',
      id: 'message',
      libelle: (
        <>
          Oscar a intercepté <MathTex tex={`c_A = ${cA}`} /> et <MathTex tex={`c_B = ${cB}`} />. Quel est le
          message <MathTex tex="m" /> ?
        </>
      ),
      attendu: m,
      placeholder: 'Ex : 77',
      aide: `Un entier entre 0 et ${n - 1}.`,
    },
    {
      type: 'choix',
      id: 'lecon',
      libelle: <>Qu'est-ce qui a rendu cette attaque possible ?</>,
      attendu: 'le partage du même module n entre deux utilisateurs',
      options: melanger([
        'le partage du même module n entre deux utilisateurs',
        'le fait que les deux exposants publics soient trop petits',
        'la réutilisation du même message par Alice et Bob',
      ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

export default function AttaqueParModuleCommun() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { n, eA, eB, cA, cB, u, v, m } = exo.donnees;
  const inv = inverseNecessaire(exo);
  const cible = chiffreAssocie(exo);
  const puA = puissanceRelative(cA, u, n);
  const puB = puissanceRelative(cB, v, n);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Une implémentation maladroite attribue <strong>le même module</strong> <MathTex tex="n" /> à deux
          utilisateurs, Alice et Bob, avec des exposants publics différents{' '}
          <MathTex tex={`e_A = ${eA}`} /> et <MathTex tex={`e_B = ${eB}`} />, premiers entre eux.
        </p>
        <p>
          Un même message <MathTex tex="m" /> leur est envoyé à tous les deux. Oscar intercepte les deux
          cryptogrammes. Il va retrouver <MathTex tex="m" /> sans casser aucune clé privée, et sans factoriser{' '}
          <MathTex tex="n" />.
        </p>
        <div className="exercice-formule">
          <MathTex tex="c_A \equiv m^{e_A}" /> et <MathTex tex="c_B \equiv m^{e_B} \pmod n" />
        </div>
      </Enonce>
      <Donnees
        elements={[
          ['Module commun n', String(n)],
          ['Exposants publics', `${eA} et ${eB}`],
          ['Cryptogrammes interceptés', `${cA} et ${cB}`],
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
            {eA} × {u} + {eB} × {v} = 1, et le message intercepté vaut {m}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Bézout sur les exposants.</strong> {eA} et {eB} sont premiers entre eux, donc l'algorithme
              d'Euclide étendu fournit un couple d'entiers relatifs :
              <div className="exercice-formule">
                <MathTex tex={`${eA} \\times (${u}) + ${eB} \\times (${v}) = 1`} />
              </div>
              En imposant <MathTex tex="u" /> entre 1 et {eB - 1}, le couple devient unique — sans quoi on
              pourrait toujours ajouter {eB} à <MathTex tex="u" /> en retranchant {eA} à{' '}
              <MathTex tex="v" />. Et <MathTex tex="v" /> est nécessairement négatif, puisque{' '}
              {eA} × {u} dépasse déjà 1.
            </li>
            <li>
              <strong>L'idée de l'attaque.</strong> En combinant les deux cryptogrammes avec ces exposants :
              <div className="exercice-formule">
                <MathTex
                  tex={`c_A^{\\,u} \\times c_B^{\\,v} \\equiv \\left(m^{${eA}}\\right)^{u} \\times \\left(m^{${eB}}\\right)^{v} \\equiv m^{${eA}u + ${eB}v} \\equiv m^{1} \\equiv m \\pmod{${n}}`}
                />
              </div>
              Les exposants s'additionnent et se réduisent à 1 : le message réapparaît.
            </li>
            <li>
              <strong>Traiter l'exposant négatif.</strong> Une puissance négative se calcule en passant par
              l'inverse : <MathTex tex="x^{-k} = (x^{-1})^{k}" />. Ici <MathTex tex={`v = ${v}`} />, il faut
              donc l'inverse de {cible} modulo {n}, qui vaut <strong>{inv}</strong> (on le vérifie :{' '}
              {cible} × {inv} ≡ 1 mod {n}). Cet inverse existe car {cible} est premier avec {n}.
            </li>
            <li>
              <strong>Le calcul final.</strong>
              <pre className="exercice-code">
                {`${cA} ^ (${u}) mod ${n} = ${puA}\n` +
                  `${cB} ^ (${v}) mod ${n} = ${puB}\n` +
                  `${puA} × ${puB} mod ${n} = ${m}`}
              </pre>
              Le message était <strong>{m}</strong>.
            </li>
            <li>
              <strong>La leçon.</strong> Ni les clés privées ni la factorisation de {n} n'ont été attaquées. La
              faute est ailleurs : <strong>deux utilisateurs ne doivent jamais partager le même module</strong>.
              Chacun doit générer ses propres {' '}
              <MathTex tex="p" /> et <MathTex tex="q" />, donc son propre <MathTex tex="n" />.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              La relation de Bézout porte sur <strong>les exposants</strong>, pas sur le module. C'est{' '}
              <MathTex tex="\gcd(e_A, e_B) = 1" /> qui rend l'attaque possible.
            </li>
            <li>
              Un exposant négatif n'a rien d'interdit modulo {n} : il signifie simplement qu'on travaille avec
              l'inverse, qui existe dès que la base est première avec le module.
            </li>
            <li>
              Cette attaque illustre un principe général : un protocole peut être cassé sans que la primitive
              cryptographique le soit. Ici RSA est intact, c'est son usage qui est fautif.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
