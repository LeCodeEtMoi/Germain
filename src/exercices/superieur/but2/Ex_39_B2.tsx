import { useState } from 'react';
import { Donnees } from '@/components/exercice/ExerciceUI.tsx';
import { Cadre, Chargement, Enonce, MathTex, Questions, Titre, entier, melanger, useTirage, type Question } from './_commun.ts';
import { pgcd, puissanceMod } from './_arithmetique.ts';
import { genererRsa, type CleRsa } from './_asymetrique.ts';

/**
 * Exercice : confidentialité et authenticité avec RSA.
 *
 *   Deux correspondants, deux paires de clés. Chiffrer avec la clé publique
 *   du destinataire assure la confidentialité ; chiffrer avec sa propre clé
 *   privée assure l'authenticité. L'exercice fait enchaîner les deux, dans
 *   le bon ordre, puis remonter la chaîne côté destinataire.
 *
 *   Contrainte technique : le module de l'expéditeur doit être le plus petit
 *   des deux, sinon la signature ne survivrait pas à la réduction modulo le
 *   module du destinataire.
 */

/* ===== Logique ===== */

export type Exercice = {
  /** La clé de l'expéditeur, celle qui signe. */
  expediteur: CleRsa;
  /** La clé du destinataire, celle qui protège. */
  destinataire: CleRsa;
  /** La note transmise. */
  note: number;
  roles: { expediteur: string; destinataire: string; objet: string };
};

const ROLES = [
  { expediteur: 'un professeur', destinataire: 'le secrétariat', objet: 'une note' },
  { expediteur: 'une médecin', destinataire: 'le laboratoire', objet: 'un résultat' },
  { expediteur: 'un arbitre', destinataire: 'la fédération', objet: 'un score' },
];

export function genererExercice(): Exercice {
  for (;;) {
    const expediteur = genererRsa(30, 95);
    const destinataire = genererRsa(100, 400);
    if (expediteur.n >= destinataire.n) continue;
    const note = entier(2, Math.min(20, expediteur.n - 2));
    if (pgcd(note, expediteur.n) !== 1) continue;
    return { expediteur, destinataire, note, roles: melanger(ROLES)[0] };
  }
}

/** La note chiffrée pour la confidentialité seule. */
export const noteConfidentielle = (exo: Exercice) =>
  puissanceMod(exo.note, exo.destinataire.e, exo.destinataire.n);

/** La signature : la note élevée à la puissance privée de l'expéditeur. */
export const signature = (exo: Exercice) => puissanceMod(exo.note, exo.expediteur.d, exo.expediteur.n);

/** Le message transmis : la signature, chiffrée pour le destinataire. */
export const messageTransmis = (exo: Exercice) =>
  puissanceMod(signature(exo), exo.destinataire.e, exo.destinataire.n);

export const questions = (exo: Exercice): Question[] => [
  {
    type: 'nombre',
    id: 'dExpediteur',
    libelle: (
      <>
        La clé publique de {exo.roles.expediteur} est{' '}
        <MathTex tex={`(${exo.expediteur.n}, ${exo.expediteur.e})`} />. Quelle est sa clé privée{' '}
        <MathTex tex="d" /> ?
      </>
    ),
    attendu: exo.expediteur.d,
    placeholder: 'Ex : 7',
    aide: `Un entier entre 1 et ${exo.expediteur.phi - 1}.`,
  },
  {
    type: 'nombre',
    id: 'dDestinataire',
    libelle: (
      <>
        Et celle de {exo.roles.destinataire}, dont la clé publique est{' '}
        <MathTex tex={`(${exo.destinataire.n}, ${exo.destinataire.e})`} /> ?
      </>
    ),
    attendu: exo.destinataire.d,
    placeholder: 'Ex : 23',
    aide: `Un entier entre 1 et ${exo.destinataire.phi - 1}.`,
  },
  {
    type: 'nombre',
    id: 'confidentiel',
    libelle: (
      <>
        Pour que personne d'autre ne puisse lire {exo.roles.objet} de valeur{' '}
        <strong>{exo.note}</strong>, avec quelle clé faut-il la chiffrer ? Donne le cryptogramme obtenu.
      </>
    ),
    attendu: noteConfidentielle(exo),
    placeholder: 'Ex : 184',
    aide: `Un entier entre 0 et ${exo.destinataire.n - 1}.`,
  },
  {
    type: 'nombre',
    id: 'signature',
    libelle: (
      <>
        Pour prouver que {exo.roles.objet} vient bien de lui, {exo.roles.expediteur} la signe avec sa clé
        privée. Que vaut cette signature ?
      </>
    ),
    attendu: signature(exo),
    placeholder: 'Ex : 31',
    aide: `Un entier entre 0 et ${exo.expediteur.n - 1}.`,
  },
  {
    type: 'nombre',
    id: 'recu',
    libelle: (
      <>
        {exo.roles.destinataire.charAt(0).toUpperCase() + exo.roles.destinataire.slice(1)} reçoit le message{' '}
        <strong>{messageTransmis(exo)}</strong>, obtenu en chiffrant la signature avec sa clé publique. Quelle
        est la valeur d'origine ?
      </>
    ),
    attendu: exo.note,
    placeholder: 'Ex : 7',
    aide: 'La valeur de départ.',
  },
];

/* ===== Affichage ===== */

export default function RsaEtAuthentification() {
  const [exo, regenerer] = useTirage(genererExercice);
  const [essai, setEssai] = useState(0);
  if (!exo) return <Chargement />;

  const E = exo.expediteur;
  const D = exo.destinataire;
  const conf = noteConfidentielle(exo);
  const sig = signature(exo);
  const transmis = messageTransmis(exo);

  return (
    <Cadre>
      <Titre />
      <Enonce>
        <p>
          Avec RSA, une même paire de clés rend deux services distincts, selon la clé que l'on emploie à
          l'émission.
        </p>
        <div className="exercice-formule">
          chiffrer avec la clé <strong>publique du destinataire</strong> → confidentialité
          <br />
          chiffrer avec sa propre clé <strong>privée</strong> → authenticité
        </div>
        <p>
          {exo.roles.expediteur.charAt(0).toUpperCase() + exo.roles.expediteur.slice(1)} veut transmettre{' '}
          {exo.roles.objet} à {exo.roles.destinataire}, en assurant les deux à la fois : il signe d'abord, puis
          chiffre le résultat.
        </p>
      </Enonce>
      <Donnees
        elements={[
          [`Clé publique de ${exo.roles.expediteur}`, `(${E.n} ; ${E.e})`],
          [`Clé publique de ${exo.roles.destinataire}`, `(${D.n} ; ${D.e})`],
          [`Valeur à transmettre`, String(exo.note)],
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
            Clés privées {E.d} et {D.d} ; la version confidentielle vaut {conf}, la signature {sig}, et le
            message reçu redonne bien {exo.note}.
          </p>
        }
        correction={
          <>
            <li>
              <strong>Les deux clés privées.</strong> {E.n} = {E.p} × {E.q}, donc{' '}
              <MathTex tex={`\\varphi = ${E.phi}`} /> et <MathTex tex={`d = ${E.d}`} /> (inverse de{' '}
              {E.e} modulo {E.phi}). De même {D.n} = {D.p} × {D.q}, <MathTex tex={`\\varphi = ${D.phi}`} /> et{' '}
              <MathTex tex={`d = ${D.d}`} />. Factoriser le module est ici immédiat ; c'est précisément ce qui
              devient impossible avec de vrais modules.
            </li>
            <li>
              <strong>La confidentialité.</strong> Pour que seul {exo.roles.destinataire} puisse lire, on
              chiffre avec <em>sa</em> clé publique : lui seul détient la clé privée correspondante.
              <div className="exercice-formule">
                <MathTex tex={`${exo.note}^{${D.e}} \\equiv ${conf} \\pmod{${D.n}}`} />
              </div>
              Utiliser sa propre clé privée ici ne protégerait rien : tout le monde connaît la clé publique qui
              la défait.
            </li>
            <li>
              <strong>La signature.</strong> Pour prouver l'origine, {exo.roles.expediteur} applique{' '}
              <em>sa</em> clé privée :
              <div className="exercice-formule">
                <MathTex tex={`${exo.note}^{${E.d}} \\equiv ${sig} \\pmod{${E.n}}`} />
              </div>
              N'importe qui peut vérifier en appliquant sa clé publique — et seul lui a pu produire cette
              valeur.
            </li>
            <li>
              <strong>Les deux à la fois.</strong> On signe, <em>puis</em> on chiffre :{' '}
              <MathTex tex={`${sig}^{${D.e}} \\equiv ${transmis} \\pmod{${D.n}}`} />. C'est le message
              effectivement envoyé.
            </li>
            <li>
              <strong>La lecture, dans l'ordre inverse.</strong> {exo.roles.destinataire} retire d'abord la
              couche de confidentialité avec sa clé privée, puis la couche de signature avec la clé publique de
              l'expéditeur :
              <pre className="exercice-code">
                {`${transmis} ^ ${D.d} mod ${D.n} = ${sig}      (on retrouve la signature)\n` +
                  `${sig} ^ ${E.e} mod ${E.n} = ${exo.note}      (on retrouve la valeur)`}
              </pre>
              Le fait que la seconde étape aboutisse à une valeur sensée prouve que le message vient bien de{' '}
              {exo.roles.expediteur}.
            </li>
            <li>
              <strong>Une contrainte discrète.</strong> La signature {sig} doit rester inférieure au module{' '}
              {D.n} du destinataire, sinon la réduction modulo {D.n} la tronquerait sans retour possible. C'est
              pourquoi, dans la pratique, on signe l'empreinte du message plutôt que le message, et jamais
              l'inverse.
            </li>
          </>
        }
        conseils={
          <>
            <li>
              Retiens la règle par le service rendu : la clé <strong>publique du destinataire</strong> ferme la
              porte, la clé <strong>privée de l'expéditeur</strong> appose la signature.
            </li>
            <li>
              L'ordre compte à la lecture : on défait les couches dans le sens inverse de leur pose. Clé privée
              du destinataire d'abord, clé publique de l'expéditeur ensuite.
            </li>
            <li>
              Chaque exponentiation se fait modulo <strong>le module associé à la clé employée</strong>.
              Mélanger {E.n} et {D.n} en cours de route donne un résultat sans aucun sens.
            </li>
          </>
        }
      />
    </Cadre>
  );
}
