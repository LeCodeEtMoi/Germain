import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, useTirage, type Question } from './_commun.ts';
import { MOTS_COURTS, MOTS_MOYENS, verifierTexte, versLettre, versNombre } from './_crypto.ts';
import {
  determinantHill,
  hillAppliquer,
  hillChiffrer,
  matriceHillAleatoire,
  texSystemeHill,
  type MatriceHill,
} from './_asymetrique.ts';

/**
 * Exercice : chiffrer avec le chiffre de Hill (version bigraphique).
 *
 *   Les lettres sont regroupées deux par deux, converties en entiers, puis
 *   transformées par un système de deux congruences modulo 26. L'intérêt
 *   pédagogique est qu'une même lettre ne se chiffre plus toujours de la
 *   même façon : tout dépend de sa voisine.
 */

/* ===== Logique ===== */

export type Exercice = {
  m: MatriceHill;
  /** Le bigramme de la première question. */
  bigramme: string;
  /** Un mot de longueur paire à chiffrer entièrement. */
  mot: string;
};

const motsPairs = (liste: readonly string[]) => liste.filter((m) => m.length % 2 === 0);

export function genererExercice(): Exercice {
  const m = matriceHillAleatoire();
  const bigramme = choisir(MOTS_COURTS).slice(0, 2);
  const candidats = motsPairs([...MOTS_MOYENS, ...MOTS_COURTS.map((x) => x.slice(0, 4))]);
  return { m, bigramme, mot: choisir(candidats) };
}

export const bigrammeChiffre = (exo: Exercice) => hillChiffrer(exo.bigramme, exo.m);
export const motChiffre = (exo: Exercice) => hillChiffrer(exo.mot, exo.m);

export const questions = (exo: Exercice): Question[] => {
  const x1 = versNombre(exo.bigramme[0]);
  const x2 = versNombre(exo.bigramme[1]);
  const [y1, y2] = hillAppliquer(exo.m, x1, x2);
  return [
    {
      type: 'nombre',
      id: 'y1',
      libelle: (
        <>
          Le bigramme <strong>{exo.bigramme}</strong> devient le couple ({x1} ; {x2}). Que vaut{' '}
          <MathTex tex="y_1" /> ?
        </>
      ),
      attendu: y1,
      placeholder: 'Ex : 13',
      aide: 'Un entier entre 0 et 25.',
    },
    {
      type: 'nombre',
      id: 'y2',
      libelle: <>Et <MathTex tex="y_2" /> ?</>,
      attendu: y2,
      placeholder: 'Ex : 19',
      aide: 'Un entier entre 0 et 25.',
    },
    {
      type: 'expression',
      id: 'bigramme',
      libelle: <>Quel bigramme chiffré obtient-on finalement ?</>,
      verifier: verifierTexte(bigrammeChiffre(exo)),
      placeholder: 'Ex : NT',
      aide: 'Deux lettres.',
    },
    {
      type: 'expression',
      id: 'mot',
      libelle: (
        <>
          Chiffre maintenant le mot <strong>{exo.mot}</strong> en entier.
        </>
      ),
      verifier: verifierTexte(motChiffre(exo)),
      placeholder: 'Ex : NTKQZB',
      aide: 'Un mot en lettres, sans espaces.',
    },
  ];
};

/* ===== Affichage ===== */

/** La correspondance lettre / rang, en deux moitiés d'alphabet. */
function TableauCorrespondance() {
  const moities = [
    [0, 12],
    [13, 25],
  ];
  const rangs = (debut: number, fin: number) => Array.from({ length: fin - debut + 1 }, (_, i) => debut + i);
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <tbody>
          {moities.flatMap(([debut, fin]) => [
            <tr key={`lettres-${debut}`}>
              {rangs(debut, fin).map((k) => (
                <th scope="col" key={k}>
                  {versLettre(k)}
                </th>
              ))}
            </tr>,
            <tr key={`rangs-${debut}`}>
              {rangs(debut, fin).map((k) => (
                <td key={k}>{k}</td>
              ))}
            </tr>,
          ])}
        </tbody>
      </table>
    </div>
  );
}

export default function HillChiffrer() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const { m, bigramme, mot } = exo;
  const x1 = versNombre(bigramme[0]);
  const x2 = versNombre(bigramme[1]);
  const [y1, y2] = hillAppliquer(m, x1, x2);
  const brut1 = m.a * x1 + m.b * x2;
  const brut2 = m.c * x1 + m.d * x2;
  const chiffre = motChiffre(exo);
  const blocs = mot.match(/.{2}/g) ?? [];
  const det = determinantHill(m);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Le chiffre de Hill ne traite pas les lettres une par une : il les regroupe par paquets. Dans la version
          présentée ici, les lettres vont deux par deux, et chaque paire est transformée par un système de deux
          congruences.
        </p>
        <p>
          Chaque lettre est d'abord remplacée par son rang dans l'alphabet, de 0 pour A à 25 pour Z. On obtient
          un couple <MathTex tex="(x_1 ; x_2)" />, que l'on transforme en <MathTex tex="(y_1 ; y_2)" /> :
        </p>
        <div className="exercice-formule">
          <MathTex tex={texSystemeHill(m, 'y', 'x')} />
        </div>
        <p>
          On repasse enfin aux lettres. Conséquence intéressante : une même lettre ne donne pas toujours le même
          chiffré, puisque le résultat dépend aussi de sa voisine. L'analyse des fréquences lettre par lettre
          devient inopérante.
        </p>
      </Enonce>
      <TableauCorrespondance />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {bigramme} devient {bigrammeChiffre(exo)}, et {mot} devient {chiffre}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Étape 1 — passer aux nombres.</strong> {bigramme[0]} vaut {x1} et {bigramme[1]} vaut{' '}
              {x2}, donc le couple de départ est ({x1} ; {x2}).
            </li>
            <li>
              <strong>Étape 2 — appliquer le système.</strong>
              <div className="exercice-formule">
                <MathTex
                  tex={`\\begin{aligned} y_1 &\\equiv ${m.a} \\times ${x1} + ${m.b} \\times ${x2} = ${brut1} \\equiv ${y1} \\pmod{26} \\\\ y_2 &\\equiv ${m.c} \\times ${x1} + ${m.d} \\times ${x2} = ${brut2} \\equiv ${y2} \\pmod{26} \\end{aligned}`}
                />
              </div>
              On prend bien le <em>reste</em> de la division par 26 : {brut1} = 26 ×{' '}
              {Math.floor(brut1 / 26)} + {y1}.
            </li>
            <li>
              <strong>Étape 3 — revenir aux lettres.</strong> {y1} donne {versLettre(y1)} et {y2} donne{' '}
              {versLettre(y2)} : le bigramme chiffré est <strong>{bigrammeChiffre(exo)}</strong>.
            </li>
            <li>
              <strong>Le mot entier.</strong> On découpe {mot} en paires — {blocs.join(', ')} — et on applique la
              même transformation à chacune :
              <pre className="exercice-code">
                {blocs
                  .map((b) => {
                    const u = versNombre(b[0]);
                    const v = versNombre(b[1]);
                    const [w1, w2] = hillAppliquer(m, u, v);
                    return `${b}  (${u} ; ${v})  ->  (${w1} ; ${w2})  ->  ${versLettre(w1)}${versLettre(w2)}`;
                  })
                  .join('\n')}
              </pre>
              Soit <strong>{chiffre}</strong>.
            </li>
            <li>
              <strong>Pourquoi ce système est réversible.</strong> Son déterminant vaut {m.a} × {m.d} −{' '}
              {m.b} × {m.c} ≡ {det} (mod 26), et {det} est premier avec 26. C'est exactement la condition qui
              permettra, à l'exercice suivant, de remonter des <MathTex tex="y" /> vers les{' '}
              <MathTex tex="x" />.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Les deux lignes du système utilisent <strong>les deux</strong> lettres du bigramme. Traiter{' '}
              <MathTex tex="x_1" /> et <MathTex tex="x_2" /> séparément revient à retomber sur un chiffrement
              lettre par lettre, et donne un résultat faux.
            </li>
            <li>
              Réduis modulo 26 <strong>à la fin</strong> de chaque ligne, pas au milieu : les deux produits
              doivent être additionnés avant de prendre le reste.
            </li>
            <li>
              Si le mot a un nombre impair de lettres, on complète par une lettre convenue, qu'on supprimera
              après déchiffrement.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
