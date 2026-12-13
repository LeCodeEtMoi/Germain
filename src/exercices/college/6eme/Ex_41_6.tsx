import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, melanger, useTirage, type Question } from './_commun.ts';
import { effectifTotal, libelles, plusGrande, plusPetite, serieDistincte, type Categorie } from './_commun.ts';

/**
 * Exercice : lire un tableau d'effectifs.
 *
 *   Les quatre questions couvrent ce qu'on demande toujours d'un tableau :
 *   le total, l'extremum, l'étendue, et une comparaison entre deux lignes.
 *   Tous les effectifs sont distincts : « le plus » et « le moins » ont donc
 *   chacun une réponse unique.
 */

/* ===== Logique ===== */

const ENQUETES = [
  { question: 'Quelle activité as-tu choisie pour la journée sportive ?', sujet: 'élèves', colonne: 'Activité' },
  { question: 'Quel animal possèdes-tu à la maison ?', sujet: 'élèves', colonne: 'Animal' },
  { question: 'Quel type de livre empruntes-tu le plus au CDI ?', sujet: 'emprunts', colonne: 'Type de livre' },
  { question: 'Quelle couleur préfères-tu ?', sujet: 'réponses', colonne: 'Couleur' },
];

export type Exercice = {
  serie: Categorie[];
  /** Les deux catégories que l'on compare dans la dernière question. */
  comparees: [string, string];
  enquete: (typeof ENQUETES)[number];
};

export function genererExercice(): Exercice {
  const noms = libelles(5);
  const serie = serieDistincte(noms, 3, 48);
  const [a, b] = melanger(serie).slice(0, 2);
  // On compare la plus grande à la plus petite des deux, pour que la question ait un sens.
  const comparees: [string, string] =
    a.effectif > b.effectif ? [a.nom, b.nom] : [b.nom, a.nom];
  return { serie, comparees, enquete: choisir(ENQUETES) };
}

export const total = (exo: Exercice) => effectifTotal(exo.serie);
export const etendue = (exo: Exercice) => plusGrande(exo.serie).effectif - plusPetite(exo.serie).effectif;
export const ecartCompare = (exo: Exercice) => {
  const trouver = (nom: string) => exo.serie.find((c) => c.nom === nom)!.effectif;
  return trouver(exo.comparees[0]) - trouver(exo.comparees[1]);
};

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'total',
    libelle: <>Combien de {exo.enquete.sujet} ce tableau compte-t-il en tout ?</>,
    attendu: total(exo),
    placeholder: 'Ex : 120',
    aide: 'Un nombre entier.',
  },
  {
    type: 'choix',
    id: 'maximum',
    libelle: <>Quelle est la réponse la plus fréquente ?</>,
    attendu: plusGrande(exo.serie).nom,
    options: exo.serie.map((c) => ({ valeur: c.nom, contenu: <>{c.nom}</> })),
  },
  {
    type: 'nombre',
    id: 'etendue',
    libelle: <>Quel écart sépare la réponse la plus fréquente de la moins fréquente ?</>,
    attendu: etendue(exo),
    placeholder: 'Ex : 31',
    aide: 'Un nombre entier.',
  },
  {
    type: 'nombre',
    id: 'comparaison',
    libelle: (
      <>
        Combien de {exo.enquete.sujet} de plus pour « {exo.comparees[0]} » que pour « {exo.comparees[1]} » ?
      </>
    ),
    attendu: ecartCompare(exo),
    placeholder: 'Ex : 12',
    aide: 'Un nombre entier.',
  },
];

/* ===== Affichage ===== */

function TableauEffectifs({ exo }: { exo: Exercice }) {
  return (
    <div className="exercice-tableau-conteneur">
      <table className="exercice-tableau">
        <thead>
          <tr>
            <th scope="col">{exo.enquete.colonne}</th>
            {exo.serie.map((c) => (
              <th scope="col" key={c.nom}>
                {c.nom}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Effectif</th>
            {exo.serie.map((c) => (
              <td key={c.nom}>{c.effectif}</td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function LireUnTableau() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const max = plusGrande(exo.serie);
  const min = plusPetite(exo.serie);
  const t = total(exo);
  const e = etendue(exo);
  const ecart = ecartCompare(exo);
  const detail = exo.serie.map((c) => c.effectif).join(' + ');

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          On a posé la question « {exo.enquete.question} » et rangé les réponses dans un tableau. Chaque nombre de
          la seconde ligne s'appelle un <strong>effectif</strong> : c'est le nombre de {exo.enquete.sujet} ayant
          donné cette réponse.
        </p>
      </Enonce>
      <TableauEffectifs exo={exo} />
      <Questions
        key={essai}
        questions={questions(exo)}
        onNouveau={() => {
          regenerer();
          setEssai((x) => x + 1);
        }}
        succes={
          <p>
            {t} {exo.enquete.sujet} en tout, « {max.nom} » en tête avec {max.effectif}, un écart de {e} avec «{' '}
            {min.nom} ».
          </p>
        }
        correction={
          <>
            <li>
              <strong>L'effectif total.</strong> On additionne toute la ligne des effectifs :{' '}
              {detail} = <strong>{t}</strong>. C'est le nombre de {exo.enquete.sujet} interrogés.
            </li>
            <li>
              <strong>La réponse la plus fréquente.</strong> On cherche le plus grand effectif de la ligne :{' '}
              {max.effectif}, obtenu par « <strong>{max.nom}</strong> ». Attention à ne pas confondre avec la
              première colonne du tableau : l'ordre d'écriture ne dit rien de la popularité.
            </li>
            <li>
              <strong>L'écart entre les extrêmes.</strong> Le plus grand effectif est {max.effectif} (« {max.nom}{' '}
              »), le plus petit {min.effectif} (« {min.nom} »). L'écart vaut {max.effectif} − {min.effectif} ={' '}
              <strong>{e}</strong>. On l'appelle aussi l'<em>étendue</em> de la série.
            </li>
            <li>
              <strong>La comparaison.</strong> Il suffit de soustraire les deux effectifs concernés :{' '}
              {exo.serie.find((c) => c.nom === exo.comparees[0])!.effectif} −{' '}
              {exo.serie.find((c) => c.nom === exo.comparees[1])!.effectif} = <strong>{ecart}</strong>.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Un <strong>effectif</strong> compte des {exo.enquete.sujet}, pas des catégories. La question « quel
              est le plus grand effectif ? » appelle un nombre, « quelle est la réponse la plus fréquente ? »
              appelle un mot.
            </li>
            <li>
              Pour le total, additionne dans l'ordre du tableau et recompte une seconde fois : c'est l'endroit où
              l'on oublie le plus souvent une colonne.
            </li>
            <li>
              Un écart est toujours positif : on retire le plus petit au plus grand, jamais l'inverse.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
