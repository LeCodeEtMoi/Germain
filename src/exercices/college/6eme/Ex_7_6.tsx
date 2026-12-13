import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { arrondirDecimal, arrondirEntier, dec, ecrire, estPileAuMilieu, valeur, type Decimal } from './_commun.ts';

/**
 * Exercice : arrondir un nombre décimal.
 *
 *   Q1 : arrondi à l'unité.
 *   Q2 : arrondi au dixième.
 *   Q3 : arrondi d'un grand entier à la centaine.
 *
 *   Les tirages évitent les cas « pile au milieu » (un 5 suivi de zéros), pour
 *   qu'il n'y ait jamais de discussion sur la convention.
 *   Tous les arrondis sont calculés sur des entiers : aucun flottant n'intervient.
 */

/* ===== Logique ===== */

const CONTEXTES = [
  { sujet: 'la distance parcourue par un coureur', unite: 'km' },
  { sujet: "la masse d'un colis", unite: 'kg' },
  { sujet: "la contenance d'un arrosoir", unite: 'L' },
  { sujet: "la longueur d'un couloir", unite: 'm' },
];

export type Exercice = { nombre: Decimal; contexte: (typeof CONTEXTES)[number]; grand: number };

export function genererExercice(): Exercice {
  for (;;) {
    const nombre = dec(entier(2, 59) * 1000 + entier(1, 999), 3);
    // On écarte les cas limites, où le chiffre suivant la coupure est un 5 seul.
    if (estPileAuMilieu(nombre, 0) || estPileAuMilieu(nombre, 1)) continue;
    const grand = entier(1000, 99999);
    if (grand % 100 === 50) continue;
    return { nombre, contexte: choisir(CONTEXTES), grand };
  }
}

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'unite',
    libelle: <>Arrondis <strong>{ecrire(exo.nombre)}</strong> à l'unité.</>,
    attendu: valeur(arrondirDecimal(exo.nombre, 0)),
    placeholder: 'Ex : 7',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'dixieme',
    libelle: <>Arrondis le même nombre au <strong>dixième</strong>.</>,
    attendu: valeur(arrondirDecimal(exo.nombre, 1)),
    placeholder: 'Ex : 7,4',
    aide: 'Un nombre avec un seul chiffre après la virgule.',
  },
  {
    type: 'nombre',
    id: 'centaine',
    libelle: (
      <>
        Un stade a accueilli <strong>{exo.grand.toLocaleString('fr-FR').replace(/\s/g, ' ')}</strong> spectateurs.
        Arrondis ce nombre à la <strong>centaine</strong>.
      </>
    ),
    attendu: arrondirEntier(exo.grand, 100),
    placeholder: 'Ex : 12 300',
    aide: 'Un nombre entier, multiple de 100.',
  },
];

/* ===== Affichage ===== */

export default function ArrondirDecimal() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = exo.nombre;
  const texte = ecrire(n);
  const [, apres] = texte.split(',');
  const aUnite = arrondirDecimal(n, 0);
  const auDixieme = arrondirDecimal(n, 1);
  const chiffreDixiemes = Number(apres[0]);
  const chiffreCentiemes = Number(apres[1]);
  const aCentaine = arrondirEntier(exo.grand, 100);
  const chiffreDizaines = Math.floor((exo.grand % 100) / 10);
  const espacer = (x: number) => x.toLocaleString('fr-FR').replace(/\s/g, ' ');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          <strong>Arrondir</strong>, c'est remplacer un nombre par la valeur la plus proche à un rang donné. La
          règle est toujours la même : on regarde <em>le chiffre juste après</em> le rang demandé. S'il vaut 5 ou
          plus, on monte d'un cran ; sinon, on garde.
        </p>
        <p>
          On mesure {exo.contexte.sujet} : <strong>{texte} {exo.contexte.unite}</strong>.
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
            {texte} vaut environ {ecrire(aUnite)} à l'unité et {ecrire(auDixieme)} au dixième ; {espacer(exo.grand)}{' '}
            vaut environ {espacer(aCentaine)} à la centaine.
          </p>
        }
        correction={
          <>
            <li>
              <strong>À l'unité.</strong> Le rang demandé est celui des unités. Le chiffre juste après est celui des
              dixièmes : c'est <strong>{chiffreDixiemes}</strong>.{' '}
              {chiffreDixiemes >= 5
                ? `Comme ${chiffreDixiemes} est supérieur ou égal à 5, on monte : la partie entière passe de ${Math.floor(n.chiffres / 1000)} à ${valeur(aUnite)}.`
                : `Comme ${chiffreDixiemes} est inférieur à 5, on garde la partie entière telle quelle : ${valeur(aUnite)}.`}
            </li>
            <li>
              <strong>Au dixième.</strong> On conserve un chiffre après la virgule. Celui qui suit est le chiffre
              des centièmes : <strong>{chiffreCentiemes}</strong>.{' '}
              {chiffreCentiemes >= 5
                ? `Il vaut 5 ou plus, donc le chiffre des dixièmes passe de ${chiffreDixiemes} à ${chiffreDixiemes + 1}.`
                : 'Il est inférieur à 5, donc le chiffre des dixièmes ne bouge pas.'}{' '}
              On obtient <strong>{ecrire(auDixieme)}</strong>.
            </li>
            <li>
              <strong>À la centaine.</strong> Pour {espacer(exo.grand)}, le rang demandé est la centaine. Le chiffre
              juste après est celui des dizaines : <strong>{chiffreDizaines}</strong>.{' '}
              {chiffreDizaines >= 5
                ? 'Il vaut 5 ou plus, donc on monte à la centaine suivante.'
                : 'Il est inférieur à 5, donc on garde la centaine en cours.'}{' '}
              Les chiffres des dizaines et des unités deviennent des zéros :{' '}
              <strong>{espacer(aCentaine)}</strong>.
            </li>
            <li>
              <strong>Un contrôle rapide.</strong> Un arrondi doit toujours être proche du nombre de départ. Ici
              l'écart vaut {ecrire({ chiffres: Math.abs(n.chiffres - aUnite.chiffres * 1000), decimales: 3 })} pour
              l'arrondi à l'unité : c'est bien moins que 1.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              On ne regarde qu'<strong>un seul</strong> chiffre, celui qui suit le rang demandé. Les suivants ne
              comptent pas, même s'ils sont grands.
            </li>
            <li>
              Arrondir à la centaine ne veut pas dire supprimer les deux derniers chiffres : il faut les remplacer
              par des zéros, et parfois monter d'une centaine.
            </li>
            <li>
              L'arrondi au dixième garde un chiffre après la virgule, l'arrondi au centième en garde deux. Compte
              les rangs avant de couper.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
