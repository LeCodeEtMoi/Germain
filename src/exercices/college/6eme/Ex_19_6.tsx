import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, melanger, useTirage, type Question } from './_commun.ts';
import { CRITERES, estDivisiblePar, sommeDesChiffres, type Diviseur } from './_commun.ts';

/**
 * Exercice : critères de divisibilité par 2, 3, 5, 9 et 10.
 *
 *   Q1 : le nombre est-il divisible par le diviseur tiré ? (oui / non)
 *   Q2 : la somme des chiffres — l'outil des critères de 3 et de 9.
 *   Q3 : repérer, parmi quatre nombres, le seul divisible par 9.
 *   Q4 : compléter un nombre pour le rendre divisible par 3.
 */

/* ===== Logique ===== */

const CANDIDATS: Diviseur[] = [2, 3, 5, 9, 10];

export type Exercice = {
  nombre: number;
  diviseur: Diviseur;
  /** Quatre nombres dont un seul est divisible par 9. */
  quatuor: number[];
  bonDeNeuf: number;
  /** Le début d'un nombre à compléter pour qu'il soit divisible par 3. */
  prefixe: number;
};

export function genererExercice(): Exercice {
  const nombre = entier(1000, 9999);
  const diviseur = choisir(CANDIDATS);

  // Un multiple de 9 et trois nombres qui ne le sont pas, tous de même longueur.
  const bonDeNeuf = 9 * entier(12, 110);
  const autres: number[] = [];
  while (autres.length < 3) {
    const n = entier(100, 999);
    if (n % 9 !== 0 && n !== bonDeNeuf && !autres.includes(n)) autres.push(n);
  }

  return {
    nombre,
    diviseur,
    quatuor: melanger([bonDeNeuf, ...autres]),
    bonDeNeuf,
    prefixe: entier(14, 97),
  };
}

/** Le plus petit chiffre des unités qui rend `prefixe•` divisible par 3. */
export const chiffreManquant = (exo: Exercice): number => (3 - ((exo.prefixe * 10) % 3)) % 3;

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'choix',
    id: 'divisible',
    libelle: (
      <>
        Le nombre <strong>{exo.nombre}</strong> est-il divisible par <strong>{exo.diviseur}</strong> ?
      </>
    ),
    attendu: estDivisiblePar(exo.nombre, exo.diviseur) ? 'oui' : 'non',
    enLigne: true,
    options: [
      { valeur: 'oui', contenu: <>Oui</> },
      { valeur: 'non', contenu: <>Non</> },
    ],
  },
  {
    type: 'nombre',
    id: 'somme',
    libelle: <>Quelle est la somme des chiffres de {exo.nombre} ?</>,
    attendu: sommeDesChiffres(exo.nombre),
    placeholder: 'Ex : 17',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'neuf',
    libelle: <>Parmi ces quatre nombres, lequel est divisible par 9 ?</>,
    attendu: String(exo.bonDeNeuf),
    enLigne: true,
    options: exo.quatuor.map((n) => ({ valeur: String(n), contenu: <>{n}</> })),
  },
  {
    type: 'nombre',
    id: 'completer',
    libelle: (
      <>
        Quel est le plus petit chiffre à écrire à la place du point pour que <strong>{exo.prefixe}•</strong> soit
        divisible par 3 ?
      </>
    ),
    attendu: chiffreManquant(exo),
    placeholder: 'Ex : 2',
    aide: 'Un seul chiffre, entre 0 et 9.',
  },
];

/* ===== Affichage ===== */

export default function CriteresDivisibilite() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const somme = sommeDesChiffres(exo.nombre);
  const divise = estDivisiblePar(exo.nombre, exo.diviseur);
  const unites = exo.nombre % 10;
  const chiffre = chiffreManquant(exo);
  const complet = exo.prefixe * 10 + chiffre;

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Un nombre est <strong>divisible</strong> par un autre quand la division tombe juste, c'est-à-dire quand
          le reste est nul. Quelques critères permettent de le savoir sans poser la division.
        </p>
        <div className="exercice-formule">
          par 2 : le chiffre des unités est 0, 2, 4, 6 ou 8
          <br />
          par 5 : le chiffre des unités est 0 ou 5
          <br />
          par 10 : le chiffre des unités est 0
          <br />
          par 3 : la somme des chiffres est dans la table de 3
          <br />
          par 9 : la somme des chiffres est dans la table de 9
        </div>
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
            {exo.nombre} {divise ? 'est' : "n'est pas"} divisible par {exo.diviseur}, la somme de ses chiffres
            vaut {somme}, et {exo.prefixe}
            {chiffre} est divisible par 3.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Le test de divisibilité.</strong> Le critère de {exo.diviseur} dit que{' '}
              {CRITERES[exo.diviseur]}.{' '}
              {exo.diviseur === 3 || exo.diviseur === 9 ? (
                <>
                  Or la somme des chiffres de {exo.nombre} vaut {String(exo.nombre).split('').join(' + ')} ={' '}
                  {somme}, et {somme} {divise ? 'est' : "n'est pas"} dans la table de {exo.diviseur}.
                </>
              ) : (
                <>
                  Or le chiffre des unités de {exo.nombre} est {unites}.
                </>
              )}{' '}
              Donc {exo.nombre} <strong>{divise ? 'est' : "n'est pas"}</strong> divisible par {exo.diviseur}.
            </li>
            <li>
              <strong>La somme des chiffres.</strong> On additionne les chiffres un par un, sans tenir compte de
              leur rang : {String(exo.nombre).split('').join(' + ')} = <strong>{somme}</strong>.
            </li>
            <li>
              <strong>Le multiple de 9.</strong> On calcule la somme des chiffres de chacun :{' '}
              {exo.quatuor.map((n, i) => (
                <span key={n}>
                  {i > 0 ? ' ; ' : ''}
                  {n} → {sommeDesChiffres(n)}
                </span>
              ))}
              . Seul <strong>{exo.bonDeNeuf}</strong> a une somme ({sommeDesChiffres(exo.bonDeNeuf)}) qui est dans
              la table de 9.
            </li>
            <li>
              <strong>Compléter le nombre.</strong> Les chiffres déjà présents donnent{' '}
              {String(exo.prefixe).split('').join(' + ')} = {sommeDesChiffres(exo.prefixe)}. Il faut que{' '}
              {sommeDesChiffres(exo.prefixe)} + • soit dans la table de 3. Le plus petit chiffre qui convient est{' '}
              <strong>{chiffre}</strong> : la somme vaut alors {sommeDesChiffres(exo.prefixe) + chiffre}, et{' '}
              {complet} = 3 × {complet / 3}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Les critères de 2, 5 et 10 ne regardent que le <strong>dernier chiffre</strong>. Ceux de 3 et 9
              regardent la <strong>somme de tous les chiffres</strong> : ne les confonds pas.
            </li>
            <li>
              Tout nombre divisible par 9 est aussi divisible par 3, mais l'inverse est faux : 12 est divisible par
              3 et pas par 9.
            </li>
            <li>
              Si la somme des chiffres est encore grande, recommence avec elle : pour 7 983, on trouve 27, puis
              2 + 7 = 9. C'est donc un multiple de 9.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
