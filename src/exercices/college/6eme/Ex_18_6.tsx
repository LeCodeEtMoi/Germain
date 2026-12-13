import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';

/**
 * Exercice : calculer astucieusement (distributivité et regroupements).
 *
 *   Trois gestes de calcul mental qui reposent sur la même idée : on a le droit
 *   de découper un facteur, ou de changer l'ordre des facteurs.
 *     k × (100 + e) = k × 100 + k × e
 *     k × (100 − e) = k × 100 − k × e
 *     25 × m × 4    = 25 × 4 × m = 100 × m
 *
 *   La distributivité n'est pas écrite avec des lettres en Sixième : elle est
 *   présentée comme une manière de couper un nombre en deux morceaux faciles.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** k × (100 + ecart1) */
  k: number;
  ecart1: number;
  /** m × (100 − ecart2) */
  m: number;
  ecart2: number;
  /** 25 × p × 4 */
  p: number;
  /** Le facteur du QCM sur la décomposition. */
  qcm: { facteur: number; nombre: number };
};

export function genererExercice(): Exercice {
  const facteur = entier(3, 9);
  // Un multiple de 10 rendrait le regroupement 25 × p × 4 trop immédiat.
  let p = entier(7, 39);
  while (p % 10 === 0) p = entier(7, 39);

  return {
    k: entier(3, 9),
    ecart1: choisir([2, 3, 4, 5, 6, 7, 8, 9]),
    m: entier(3, 9),
    ecart2: choisir([1, 2, 3, 4, 5]),
    p,
    qcm: { facteur, nombre: 100 + choisir([2, 3, 4, 5, 6, 7]) },
  };
}

export const resultat1 = (exo: Exercice) => exo.k * (100 + exo.ecart1);
export const resultat2 = (exo: Exercice) => exo.m * (100 - exo.ecart2);
export const resultat3 = (exo: Exercice) => 100 * exo.p;

export const questions = (exo: Exercice): Question[] => {
  const { facteur, nombre } = exo.qcm;
  const reste = nombre - 100;
  const bonne = `${facteur} × 100 + ${facteur} × ${reste}`;
  const leurres = [
    `${facteur} × 100 + ${reste}`,
    `${facteur} × 100 × ${facteur} × ${reste}`,
    `${facteur} × 100 − ${facteur} × ${reste}`,
  ];
  return [
    {
      type: 'nombre',
      id: 'plus',
      libelle: <>Calcule astucieusement <strong>{exo.k} × {100 + exo.ecart1}</strong>.</>,
      attendu: resultat1(exo),
      placeholder: 'Ex : 714',
      aide: 'Le résultat seul.',
    },
    {
      type: 'nombre',
      id: 'moins',
      libelle: <>Calcule astucieusement <strong>{exo.m} × {100 - exo.ecart2}</strong>.</>,
      attendu: resultat2(exo),
      placeholder: 'Ex : 686',
      aide: 'Le résultat seul.',
    },
    {
      type: 'nombre',
      id: 'regroupement',
      libelle: <>Calcule astucieusement <strong>25 × {exo.p} × 4</strong>.</>,
      attendu: resultat3(exo),
      placeholder: 'Ex : 1200',
      aide: 'Le résultat seul.',
    },
    {
      type: 'choix',
      id: 'decomposition',
      libelle: <>Quelle décomposition permet de calculer <strong>{facteur} × {nombre}</strong> ?</>,
      attendu: bonne,
      options: melanger([bonne, ...leurres]).map((t) => ({ valeur: t, contenu: <>{t}</> })),
    },
  ];
};

/* ===== Affichage ===== */

/** Un calcul en plusieurs lignes, les signes « = » alignés les uns sous les autres. */
function Alignement({ depart, suites }: { depart: string; suites: string[] }) {
  const marge = ' '.repeat(depart.indexOf('=') >= 0 ? depart.indexOf('=') : 0);
  return <pre className="exercice-code">{[depart, ...suites.map((s) => `${marge}${s}`)].join('\n')}</pre>;
}

export default function CalculAstucieux() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n1 = 100 + exo.ecart1;
  const n2 = 100 - exo.ecart2;
  const r1 = resultat1(exo);
  const r2 = resultat2(exo);
  const r3 = resultat3(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Multiplier par 100 est facile, multiplier par 102 l'est beaucoup moins. L'astuce consiste à{' '}
          <strong>couper le nombre en deux morceaux faciles</strong>, à multiplier chacun, puis à regrouper.
        </p>
        <div className="exercice-formule">
          6 × 102 = 6 × 100 + 6 × 2 = 600 + 12 = 612
          <br />
          6 × 98 = 6 × 100 − 6 × 2 = 600 − 12 = 588
        </div>
        <p>
          Dans un produit, on peut aussi <strong>changer l'ordre des facteurs</strong> pour en rapprocher deux qui
          s'entendent bien : 25 × 7 × 4 devient 25 × 4 × 7 = 100 × 7 = 700.
        </p>
      </Enonce>
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((e) => e + 1);
        }}
        succes={
          <p>
            {exo.k} × {n1} = {r1}, {exo.m} × {n2} = {r2} et 25 × {exo.p} × 4 = {r3}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Couper en ajoutant.</strong> {n1} = 100 + {exo.ecart1}, donc
              <Alignement
                depart={`${exo.k} × ${n1} = ${exo.k} × 100 + ${exo.k} × ${exo.ecart1}`}
                suites={[`= ${exo.k * 100} + ${exo.k * exo.ecart1}`, `= ${r1}`]}
              />
            </li>
            <li>
              <strong>Couper en retirant.</strong> {n2} = 100 − {exo.ecart2}, donc
              <Alignement
                depart={`${exo.m} × ${n2} = ${exo.m} × 100 − ${exo.m} × ${exo.ecart2}`}
                suites={[`= ${exo.m * 100} − ${exo.m * exo.ecart2}`, `= ${r2}`]}
              />
              C'est souvent plus rapide que de couper en 90 + {10 - exo.ecart2}.
            </li>
            <li>
              <strong>Regrouper les facteurs.</strong> 25 et 4 donnent 100 : on les rapproche.
              <Alignement
                depart={`25 × ${exo.p} × 4 = 25 × 4 × ${exo.p}`}
                suites={[`= 100 × ${exo.p}`, `= ${r3}`]}
              />
            </li>
            <li>
              <strong>La décomposition correcte.</strong> Quand on coupe {exo.qcm.nombre} en 100 +{' '}
              {exo.qcm.nombre - 100}, le facteur {exo.qcm.facteur} doit multiplier{' '}
              <em>les deux morceaux</em> :{' '}
              <strong>
                {exo.qcm.facteur} × 100 + {exo.qcm.facteur} × {exo.qcm.nombre - 100}
              </strong>
              . C'est là que se niche l'erreur la plus fréquente : oublier de distribuer le facteur sur le second
              morceau.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Quand tu coupes un nombre, le facteur doit <strong>multiplier les deux morceaux</strong>. {exo.k} ×
              100 + {exo.ecart1} serait faux : il manque le {exo.k} devant le {exo.ecart1}.
            </li>
            <li>
              Choisis la coupure la plus proche d'un nombre rond. Pour {n2}, pars de 100 et retire, plutôt que de
              partir de 90 et d'ajouter.
            </li>
            <li>
              Dans un produit de plusieurs facteurs, cherche les paires qui font un nombre rond : 25 × 4 = 100,
              2 × 5 = 10, 2 × 50 = 100.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
