import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { ajouter, dec, ecrire, soustraire, verifierDecimal, type Decimal } from './_commun.ts';

/**
 * Exercice : additionner et soustraire des nombres décimaux.
 *
 *   Les deux nombres n'ont jamais le même nombre de décimales : c'est là que
 *   l'erreur se produit, quand on aligne les chiffres de droite au lieu
 *   d'aligner les virgules.
 *
 *   Q1 : une somme. Q2 : une différence. Q3 : un problème de monnaie.
 */

/* ===== Logique ===== */

const ACHATS = [
  { objet: 'un cahier', autre: 'une trousse' },
  { objet: 'un stylo', autre: 'une règle' },
  { objet: 'un classeur', autre: 'un compas' },
  { objet: 'une gourde', autre: 'un carnet' },
];

export type Exercice = {
  a: Decimal;
  b: Decimal;
  c: Decimal;
  d: Decimal;
  prix1: Decimal;
  prix2: Decimal;
  billet: number;
  achat: (typeof ACHATS)[number];
};

/** Un décimal à `decimales` chiffres après la virgule, sans zéro final. */
function tirer(entierMax: number, decimales: number): Decimal {
  for (;;) {
    const chiffres = entier(10 ** decimales, entierMax * 10 ** decimales);
    if (chiffres % 10 !== 0) return dec(chiffres, decimales);
  }
}

export function genererExercice(): Exercice {
  // Deux longueurs décimales différentes : l'alignement des virgules devient indispensable.
  const [d1, d2] = choisir([[1, 3], [2, 1], [3, 2], [1, 2]]);
  const a = tirer(60, d1);
  const b = tirer(40, d2);

  // Pour la soustraction, on tire d'abord le plus grand, puis un plus petit que lui.
  const c = tirer(90, choisir([2, 3]));
  const dDecimales = choisir([1, 2]);
  const maxD = Math.floor((c.chiffres * 10 ** dDecimales) / 10 ** c.decimales) - 1;
  let chiffresD = entier(1, maxD);
  while (chiffresD % 10 === 0) chiffresD = entier(1, maxD);
  const d = dec(chiffresD, dDecimales);

  const prix1 = dec(entier(150, 900), 2);
  const prix2 = dec(entier(150, 900), 2);
  const total = ajouter(prix1, prix2);
  return {
    a,
    b,
    c,
    d,
    prix1,
    prix2,
    // Le billet immédiatement supérieur au total : le rendu n'est jamais nul.
    billet: (Math.floor(total.chiffres / 500) + 1) * 5,
    achat: choisir(ACHATS),
  };
}

export const somme = (exo: Exercice) => ajouter(exo.a, exo.b);
export const difference = (exo: Exercice) => soustraire(exo.c, exo.d);
export const totalAchat = (exo: Exercice) => ajouter(exo.prix1, exo.prix2);
export const rendu = (exo: Exercice) => soustraire(dec(exo.billet * 100, 2), totalAchat(exo));

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'expression',
    id: 'somme',
    libelle: <>Calcule <strong>{ecrire(exo.a)} + {ecrire(exo.b)}</strong>.</>,
    verifier: verifierDecimal(somme(exo)),
    placeholder: 'Ex : 12,45',
    aide: 'Le résultat, avec une virgule.',
  },
  {
    type: 'expression',
    id: 'difference',
    libelle: <>Calcule <strong>{ecrire(exo.c)} − {ecrire(exo.d)}</strong>.</>,
    verifier: verifierDecimal(difference(exo)),
    placeholder: 'Ex : 12,45',
    aide: 'Le résultat, avec une virgule.',
  },
  {
    type: 'expression',
    id: 'rendu',
    libelle: (
      <>
        On achète {exo.achat.objet} à <strong>{ecrire(exo.prix1)} €</strong> et {exo.achat.autre} à{' '}
        <strong>{ecrire(exo.prix2)} €</strong>. On paie avec un billet de {exo.billet} €. Combien rend-on ?
      </>
    ),
    verifier: verifierDecimal(rendu(exo)),
    placeholder: 'Ex : 3,40',
    aide: 'Le montant en euros, sans écrire l’unité.',
  },
];

/* ===== Affichage ===== */

/** L'opération posée, chiffre par chiffre, virgules alignées. */
function Posee({ a, b, resultat, signe }: { a: Decimal; b: Decimal; resultat: Decimal; signe: string }) {
  const d = Math.max(a.decimales, b.decimales, resultat.decimales);
  const aligne = (x: Decimal) => ecrire({ chiffres: x.chiffres * 10 ** (d - x.decimales), decimales: d });
  const lignes = [aligne(a), `${signe} ${aligne(b)}`, '', aligne(resultat)];
  const largeur = Math.max(...lignes.map((l) => l.length));
  return (
    <pre className="exercice-code">
      {lignes.map((l) => (l === '' ? '─'.repeat(largeur) : l.padStart(largeur))).join('\n')}
    </pre>
  );
}

export default function AdditionSoustractionDecimaux() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const s = somme(exo);
  const diff = difference(exo);
  const total = totalAchat(exo);
  const reste = rendu(exo);
  const dSomme = Math.max(exo.a.decimales, exo.b.decimales);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Pour additionner ou soustraire des nombres décimaux, on pose l'opération en{' '}
          <strong>alignant les virgules</strong>, l'une sous l'autre. On peut compléter avec des zéros à droite
          pour que les deux nombres aient autant de décimales : cela ne change pas leur valeur.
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
            {ecrire(exo.a)} + {ecrire(exo.b)} = {ecrire(s)}, {ecrire(exo.c)} − {ecrire(exo.d)} = {ecrire(diff)}, et
            il reste {ecrire(reste)} € de monnaie.
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'addition.</strong> {ecrire(exo.a)} a {exo.a.decimales} décimale
              {exo.a.decimales > 1 ? 's' : ''} et {ecrire(exo.b)} en a {exo.b.decimales}. On complète avec des
              zéros jusqu'à {dSomme}, puis on additionne colonne par colonne :
              <Posee a={exo.a} b={exo.b} resultat={s} signe="+" />
            </li>
            <li>
              <strong>La soustraction.</strong> Même principe, virgules alignées :
              <Posee a={exo.c} b={exo.d} resultat={diff} signe="−" />
            </li>
            <li>
              <strong>Le problème de monnaie.</strong> On additionne d'abord les deux prix :{' '}
              {ecrire(exo.prix1)} + {ecrire(exo.prix2)} = <strong>{ecrire(total)} €</strong>. Puis on soustrait
              ce total du billet : {exo.billet} − {ecrire(total)} = <strong>{ecrire(reste)} €</strong>.
            </li>
            <li>
              <strong>Le contrôle.</strong> Un rendu de monnaie ne peut pas dépasser le billet, ni être négatif.
              Ici {ecrire(reste)} est bien compris entre 0 et {exo.billet} : le résultat est plausible.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Aligne les <strong>virgules</strong>, jamais les derniers chiffres. C'est l'erreur la plus fréquente
              quand les deux nombres n'ont pas la même longueur.
            </li>
            <li>
              Ajouter des zéros à droite d'un décimal ne change rien : {ecrire(exo.b)} et{' '}
              {ecrire({ chiffres: exo.b.chiffres * 10 ** (dSomme - exo.b.decimales), decimales: dSomme })} sont le
              même nombre.
            </li>
            <li>
              N'oublie pas la virgule dans le résultat : elle se place exactement sous celles des deux nombres.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
