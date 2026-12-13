import { useState } from 'react';
import { Cadre, Chargement, Enonce, Questions, Titre, choisir, entier, useTirage, type Question } from './_commun.ts';
import { dec, ecrire, partieEntiere, valeur, type Decimal } from './_commun.ts';

/**
 * Exercice : encadrer un nombre décimal.
 *
 *   Encadrer, c'est trouver les deux bornes les plus proches entre lesquelles
 *   le nombre se trouve, à l'unité près puis au dixième près.
 *
 *   Q1, Q2 : l'encadrement à l'unité.
 *   Q3, Q4 : l'encadrement au dixième.
 *
 *   Le nombre tiré a toujours un chiffre non nul aux dixièmes et aux centièmes,
 *   sans quoi il serait déjà un entier ou un dixième et l'encadrement
 *   n'aurait pas de sens.
 */

/* ===== Logique ===== */

export type Exercice = { nombre: Decimal };

export function genererExercice(): Exercice {
  const partie = entier(3, 48);
  const dixieme = entier(1, 8); // ni 0 ni 9 : les deux bornes restent dans la même unité
  const centieme = entier(1, 9); // non nul : le nombre n'est pas déjà un dixième
  return { nombre: dec(partie * 100 + dixieme * 10 + centieme, 2) };
}

export const bornesUnite = (d: Decimal): [number, number] => {
  const e = partieEntiere(d);
  return [e, e + 1];
};

export const bornesDixieme = (d: Decimal): [Decimal, Decimal] => {
  const basse = dec(Math.floor(d.chiffres / 10), 1);
  return [basse, dec(basse.chiffres + 1, 1)];
};

export const questions = (exo: Exercice): Question[] => {
  const [u1, u2] = bornesUnite(exo.nombre);
  const [d1, d2] = bornesDixieme(exo.nombre);
  return [
    {
      type: 'nombre',
      id: 'uniteBasse',
      libelle: (
        <>
          Encadre {ecrire(exo.nombre)} par deux entiers qui se suivent. Quel est l'entier <strong>juste en
          dessous</strong> ?
        </>
      ),
      attendu: u1,
      placeholder: 'Ex : 7',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'uniteHaute',
      libelle: <>Et l'entier <strong>juste au-dessus</strong> ?</>,
      attendu: u2,
      placeholder: 'Ex : 8',
      aide: 'Un nombre entier.',
    },
    {
      type: 'nombre',
      id: 'dixiemeBas',
      libelle: (
        <>
          On veut maintenant un encadrement plus précis, au dixième. Quel est le dixième{' '}
          <strong>juste en dessous</strong> de {ecrire(exo.nombre)} ?
        </>
      ),
      attendu: valeur(d1),
      placeholder: 'Ex : 7,3',
      aide: 'Un nombre avec un seul chiffre après la virgule.',
    },
    {
      type: 'nombre',
      id: 'dixiemeHaut',
      libelle: <>Et le dixième <strong>juste au-dessus</strong> ?</>,
      attendu: valeur(d2),
      placeholder: 'Ex : 7,4',
      aide: 'Un nombre avec un seul chiffre après la virgule.',
    },
  ];
};

/* ===== Affichage ===== */

export default function EncadrerDecimal() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const n = exo.nombre;
  const [u1, u2] = bornesUnite(n);
  const [d1, d2] = bornesDixieme(n);
  const texte = ecrire(n);
  const apres = texte.split(',')[1];

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          <strong>Encadrer</strong> un nombre, c'est le coincer entre deux valeurs proches. Encadrer à l'unité,
          c'est trouver les deux entiers qui se suivent et entre lesquels il se trouve ; encadrer au dixième, c'est
          faire la même chose avec des nombres à un chiffre après la virgule.
        </p>
        <div className="exercice-formule">{texte}</div>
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
            {u1} &lt; {texte} &lt; {u2} à l'unité, et {ecrire(d1)} &lt; {texte} &lt; {ecrire(d2)} au dixième.
          </p>
        }
        correction={
          <>
            <li>
              <strong>À l'unité.</strong> On regarde la partie entière de {texte} : c'est <strong>{u1}</strong>.
              Comme il reste 0,{apres} après la virgule, le nombre est plus grand que {u1} mais n'atteint pas{' '}
              {u2}. L'encadrement est donc :
              <div className="exercice-formule">
                {u1} &lt; {texte} &lt; {u2}
              </div>
            </li>
            <li>
              <strong>Au dixième.</strong> On coupe cette fois après le premier chiffre de la partie décimale :{' '}
              {texte} commence par {ecrire(d1)}. Le dixième juste en dessous est donc{' '}
              <strong>{ecrire(d1)}</strong>, et celui juste au-dessus <strong>{ecrire(d2)}</strong> :
              <div className="exercice-formule">
                {ecrire(d1)} &lt; {texte} &lt; {ecrire(d2)}
              </div>
            </li>
            <li>
              <strong>Pourquoi c'est plus précis.</strong> Le premier encadrement enferme le nombre dans un
              intervalle de 1, le second dans un intervalle de 0,1 : dix fois plus serré. On pourrait continuer au
              centième, puis au millième, et serrer autant qu'on veut.
            </li>
            <li>
              <strong>Attention au sens.</strong> Pour la borne du bas, on <em>coupe</em> les chiffres suivants ; on
              ne les arrondit pas. Même si {texte} est proche de {u2}, la borne inférieure reste {u1}.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Pour la borne du bas, il suffit d'effacer les chiffres qui dépassent. Pour celle du haut, on ajoute 1
              au dernier rang conservé.
            </li>
            <li>
              Encadrer n'est pas arrondir : l'encadrement donne les deux bornes, l'arrondi choisit la plus proche
              des deux.
            </li>
            <li>
              Vérifie toujours que ton nombre est bien entre les deux bornes, et que les bornes se suivent au rang
              demandé.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
