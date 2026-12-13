import { useState } from 'react';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { indicatriceEuler, inversiblesDe } from './_arithmetique.ts';
import { generateursDe, ordreDe, sousGroupe } from './_asymetrique.ts';

/**
 * Exercice : ordre d'un élément et générateurs.
 *
 *   On calcule le sous-groupe engendré par un élément, son ordre, et l'on
 *   constate que cet ordre divise toujours φ(n). Un élément est générateur
 *   exactement quand son ordre atteint φ(n) : c'est la notion dont
 *   Diffie-Hellman aura besoin.
 */

/* ===== Logique ===== */

/** Des modules dont le groupe des inversibles est cyclique et de taille lisible. */
const MODULES = [7, 9, 11, 13, 14, 17, 18, 19, 22, 23] as const;

export type Exercice = {
  n: number;
  /** L'élément dont on étudie le sous-groupe. */
  a: number;
  /** Un élément qui n'est pas générateur, pour la comparaison. */
  b: number;
};

export function genererExercice(): Exercice {
  for (;;) {
    const n = choisir(MODULES);
    const phi = indicatriceEuler(n);
    const gens = generateursDe(n);
    const petits = inversiblesDe(n).filter((x) => x !== 1 && ordreDe(x, n)! < phi);
    if (gens.length === 0 || petits.length === 0) continue;
    return { n, a: choisir(gens), b: choisir(petits) };
  }
}

export const phiDeN = (exo: Exercice) => indicatriceEuler(exo.n);
export const ordreDeA = (exo: Exercice) => ordreDe(exo.a, exo.n)!;
export const ordreDeB = (exo: Exercice) => ordreDe(exo.b, exo.n)!;
export const groupeDeA = (exo: Exercice) => sousGroupe(exo.a, exo.n);
export const groupeDeB = (exo: Exercice) => sousGroupe(exo.b, exo.n);

export const questions = (exo: Exercice): Question[] => {
  const phi = phiDeN(exo);
  return [
    {
      type: 'nombre',
      id: 'phi',
      libelle: (
        <>
          Combien <MathTex tex={`(\\mathbb{Z}/${exo.n}\\mathbb{Z})^{\\times}`} /> compte-t-il d'éléments ?
        </>
      ),
      attendu: phi,
      placeholder: 'Ex : 12',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'ordreA',
      libelle: (
        <>
          Quel est l'ordre de <strong>{exo.a}</strong> dans ce groupe, c'est-à-dire le plus petit exposant{' '}
          <MathTex tex="k > 0" /> tel que <MathTex tex={`${exo.a}^k \\equiv 1`} /> ?
        </>
      ),
      attendu: ordreDeA(exo),
      placeholder: 'Ex : 6',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'ordreB',
      libelle: <>Et l'ordre de <strong>{exo.b}</strong> ?</>,
      attendu: ordreDeB(exo),
      placeholder: 'Ex : 3',
      aide: 'Un nombre entier.',
    },
    {
      type: 'choix',
      id: 'generateur',
      libelle: <>Lequel des deux est un générateur du groupe ?</>,
      attendu: String(exo.a),
      enLigne: true,
      options: melanger([exo.a, exo.b]).map((x) => ({ valeur: String(x), contenu: <>{x}</> })),
    },
    {
      type: 'choix',
      id: 'lagrange',
      libelle: (
        <>
          Que peut-on dire de l'ordre d'un élément quelconque de{' '}
          <MathTex tex={`(\\mathbb{Z}/${exo.n}\\mathbb{Z})^{\\times}`} /> ?
        </>
      ),
      attendu: `il divise toujours ${phi}`,
      options: melanger([
        `il divise toujours ${phi}`,
        `il est toujours égal à ${phi}`,
        `il est toujours un nombre premier`,
      ]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

export default function OrdreEtGenerateurs() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const phi = phiDeN(exo);
  const inv = inversiblesDe(exo.n);
  const oA = ordreDeA(exo);
  const oB = ordreDeB(exo);
  const gA = groupeDeA(exo);
  const gB = groupeDeB(exo);
  const gens = generateursDe(exo.n);

  const puissances = (x: number, g: number[]) =>
    g.map((val, i) => `${x}^${i + 1} = ${val}`).join('   ');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          On note <MathTex tex={`(\\mathbb{Z}/${exo.n}\\mathbb{Z})^{\\times}`} /> l'ensemble des éléments
          inversibles modulo {exo.n}. Pour un élément <MathTex tex="a" /> de cet ensemble, on appelle{' '}
          <MathTex tex="\langle a \rangle" /> l'ensemble de ses puissances successives :
        </p>
        <div className="exercice-formule">
          <MathTex tex="\langle a \rangle = \{\, a,\ a^2,\ a^3,\ \ldots \,\}" />
        </div>
        <p>
          Cette liste finit toujours par revenir à 1, et se répète ensuite. Le nombre d'éléments distincts
          qu'elle contient s'appelle l'<strong>ordre</strong> de <MathTex tex="a" />. Quand cet ordre atteint le
          nombre total d'inversibles, <MathTex tex="a" /> est un <strong>générateur</strong> : ses puissances
          parcourent le groupe entier.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            Le groupe a {phi} éléments ; {exo.a} est d'ordre {oA}, donc générateur, tandis que {exo.b} n'est que
            d'ordre {oB}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Les inversibles.</strong> Ce sont les entiers de 1 à {exo.n - 1} premiers avec{' '}
              {exo.n} : {inv.join(', ')}. Il y en a <strong>{phi}</strong>, ce qui est bien{' '}
              <MathTex tex={`\\varphi(${exo.n})`} />.
            </li>
            <li>
              <strong>Les puissances de {exo.a}.</strong>
              <pre className="exercice-code">{puissances(exo.a, gA)}</pre>
              La liste revient à 1 au bout de {oA} étapes : l'ordre de {exo.a} est <strong>{oA}</strong>. Comme{' '}
              {oA} = {phi}, ses puissances ont parcouru <em>tous</em> les inversibles.
            </li>
            <li>
              <strong>Les puissances de {exo.b}.</strong>
              <pre className="exercice-code">{puissances(exo.b, gB)}</pre>
              Cette fois le retour à 1 survient après {oB} étapes seulement. Le sous-groupe engendré ne contient
              que {gB.length} éléments sur {phi} : <strong>{exo.b} n'est pas un générateur</strong>.
            </li>
            <li>
              <strong>Une régularité.</strong> {oA} et {oB} divisent tous deux {phi} — et ce n'est pas un
              hasard : l'ordre d'un élément divise toujours le nombre d'éléments du groupe. C'est le théorème de
              Lagrange, et c'est ce qui limite les ordres possibles aux diviseurs de {phi}.
            </li>
            <li>
              <strong>Tous les générateurs.</strong> Pour {exo.n}, ce sont : {gens.join(', ')}. Il y en a
              exactement <MathTex tex={`\\varphi(${phi}) = ${indicatriceEuler(phi)}`} /> — un résultat
              classique, qu'on retrouve ici en les comptant.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Pour trouver un ordre, calcule les puissances <strong>en réduisant à chaque étape</strong> et
              arrête-toi dès que tu tombes sur 1. Inutile d'aller plus loin : la suite se répète.
            </li>
            <li>
              Le théorème de Lagrange fait gagner beaucoup de temps : seuls les diviseurs de {phi} sont des
              ordres possibles. Pour tester un générateur, il suffit de vérifier que{' '}
              <MathTex tex="a^{d} \neq 1" /> pour chaque diviseur strict <MathTex tex="d" /> de {phi}.
            </li>
            <li>
              Ne confonds pas l'ordre de l'élément (combien de puissances avant de revenir à 1) et l'ordre du
              groupe (combien d'éléments en tout).
            </li>
          </>
        }
      />
    </Cadre>
  );
}
