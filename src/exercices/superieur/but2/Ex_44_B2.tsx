import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, melanger, useTirage, type Question } from './_commun.ts';
import { puissanceMod } from './_arithmetique.ts';
import { echangeAleatoire, ordreDe, type EchangeDH } from './_asymetrique.ts';

/**
 * Exercice : l'échange de clés de Diffie-Hellman.
 *
 *   Alice et Bob fabriquent un secret commun en n'échangeant que des valeurs
 *   publiques. L'exercice fait dérouler le protocole des deux côtés, puis
 *   vérifier que les deux calculs coïncident — et nommer ce qu'Ève ne peut
 *   pas faire.
 */

/* ===== Logique ===== */

export type Exercice = { echange: EchangeDH };

export function genererExercice(): Exercice {
  return { echange: echangeAleatoire() };
}

export const cleAlice = (exo: Exercice) => exo.echange.A;
export const cleBob = (exo: Exercice) => exo.echange.B;
export const secretCommun = (exo: Exercice) => exo.echange.secret;
export const cotedBob = (exo: Exercice) =>
  puissanceMod(exo.echange.A, exo.echange.b, exo.echange.p);

export const questions = (exo: Exercice): Question[] => {
  const { p, g, a, b } = exo.echange;
  return [
    {
      type: 'nombre',
      id: 'A',
      libelle: (
        <>
          Alice tire <MathTex tex={`a = ${a}`} /> et le garde secret. Quelle valeur publie-t-elle ?
        </>
      ),
      attendu: cleAlice(exo),
      placeholder: 'Ex : 15',
      aide: `Un entier entre 0 et ${p - 1}.`,
    },
    {
      type: 'nombre',
      id: 'B',
      libelle: (
        <>
          Bob tire <MathTex tex={`b = ${b}`} />. Quelle valeur publie-t-il ?
        </>
      ),
      attendu: cleBob(exo),
      placeholder: 'Ex : 9',
      aide: `Un entier entre 0 et ${p - 1}.`,
    },
    {
      type: 'nombre',
      id: 'secretAlice',
      libelle: <>Quel secret Alice calcule-t-elle à partir de la valeur reçue de Bob ?</>,
      attendu: secretCommun(exo),
      placeholder: 'Ex : 7',
      aide: `Un entier entre 0 et ${p - 1}.`,
    },
    {
      type: 'nombre',
      id: 'secretBob',
      libelle: <>Et Bob, de son côté ?</>,
      attendu: cotedBob(exo),
      placeholder: 'Ex : 7',
      aide: `Un entier entre 0 et ${p - 1}.`,
    },
    {
      type: 'choix',
      id: 'eve',
      libelle: (
        <>
          Ève a intercepté <MathTex tex={`p, g, ${cleAlice(exo)}`} /> et <MathTex tex={`${cleBob(exo)}`} />. Que
          lui manque-t-il pour obtenir le secret ?
        </>
      ),
      attendu: 'retrouver a ou b à partir de g^a ou g^b, ce qui est le problème du logarithme discret',
      options: melanger([
        'retrouver a ou b à partir de g^a ou g^b, ce qui est le problème du logarithme discret',
        'factoriser le module p, ce qui est très coûteux',
        'intercepter aussi le secret commun lors d’un troisième échange',
      ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

export default function DiffieHellman() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { p, g, a, b, A, B, secret } = exo.echange;
  const ordre = ordreDe(g, p);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Alice et Bob veulent partager une clé secrète alors que tout ce qu'ils s'envoient est écouté. Ils
          conviennent publiquement d'un nombre premier <MathTex tex={`p = ${p}`} /> et d'un générateur{' '}
          <MathTex tex={`g = ${g}`} /> de <MathTex tex={`(\\mathbb{Z}/${p}\\mathbb{Z})^{\\times}`} />.
        </p>
        <p>Chacun tire ensuite un nombre au hasard, qu'il ne communique à personne :</p>
        <div className="exercice-formule">
          Alice publie <MathTex tex="A \equiv g^{a}" /> · Bob publie <MathTex tex="B \equiv g^{b} \pmod p" />
          <br />
          puis Alice calcule <MathTex tex="B^{a}" /> et Bob calcule <MathTex tex="A^{b}" />
        </div>
        <p>
          Les deux résultats sont égaux, car <MathTex tex="(g^{b})^{a} = g^{ab} = (g^{a})^{b}" />. Ève, elle, ne
          voit passer que <MathTex tex="g^{a}" /> et <MathTex tex="g^{b}" />.
        </p>
      </Enonce>
      <Donnees
        elements={[
          ['Nombre premier p', String(p)],
          ['Générateur g', String(g)],
          ['Aléa d’Alice (secret)', String(a)],
          ['Aléa de Bob (secret)', String(b)],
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
            Alice publie {A}, Bob publie {B}, et tous deux aboutissent au même secret {secret}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>La valeur publiée par Alice.</strong>{' '}
              <MathTex tex={`A \\equiv ${g}^{${a}} \\equiv ${A} \\pmod{${p}}`} />. Elle peut l'envoyer sans
              risque : <MathTex tex="a" /> reste caché derrière l'exponentiation.
            </li>
            <li>
              <strong>Celle publiée par Bob.</strong>{' '}
              <MathTex tex={`B \\equiv ${g}^{${b}} \\equiv ${B} \\pmod{${p}}`} />.
            </li>
            <li>
              <strong>Le calcul d'Alice.</strong> Elle reçoit {B} et l'élève à sa propre puissance secrète :{' '}
              <MathTex tex={`${B}^{${a}} \\equiv ${secret} \\pmod{${p}}`} />.
            </li>
            <li>
              <strong>Le calcul de Bob.</strong> Il reçoit {A} et fait de même :{' '}
              <MathTex tex={`${A}^{${b}} \\equiv ${secret} \\pmod{${p}}`} />. Les deux trouvent{' '}
              <strong>{secret}</strong>, sans que ce nombre ait jamais circulé.
            </li>
            <li>
              <strong>Pourquoi les deux coïncident.</strong>
              <div className="exercice-formule">
                <MathTex tex={`B^{a} = (g^{b})^{a} = g^{ab} = (g^{a})^{b} = A^{b}`} />
              </div>
              C'est la commutativité des exposants qui fait tout le protocole, et rien d'autre.
            </li>
            <li>
              <strong>Ce qu'Ève ne peut pas faire.</strong> Elle connaît {p}, {g}, {A} et {B}. Pour conclure, il
              lui faudrait remonter de <MathTex tex={`${g}^{a} = ${A}`} /> à{' '}
              <MathTex tex="a" /> : c'est le <strong>problème du logarithme discret</strong>. Ici{' '}
              {g} est d'ordre {ordre}, donc {ordre} valeurs seulement sont à tester — un jeu d'enfant. Avec un{' '}
              <MathTex tex="p" /> de plusieurs centaines de chiffres, la même recherche devient hors de portée.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Les aléas <MathTex tex="a" /> et <MathTex tex="b" /> ne sont <strong>jamais</strong> transmis. Si
              un seul des deux circulait, le secret tomberait aussitôt.
            </li>
            <li>
              Le secret commun n'est pas <MathTex tex="g^{a+b}" /> mais <MathTex tex="g^{ab}" />. On élève la
              valeur reçue à sa propre puissance : on ne multiplie pas les deux valeurs publiques.
            </li>
            <li>
              Diffie-Hellman établit une clé, il ne chiffre rien et n'authentifie personne. Sans signature, il
              reste vulnérable à un intermédiaire qui se ferait passer pour Alice auprès de Bob, et inversement.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
