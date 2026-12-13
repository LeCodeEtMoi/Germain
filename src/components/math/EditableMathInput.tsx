import React, { useEffect, useRef } from 'react';

interface EditableMathInputProps {
  onInput?: (value: string) => void;
}

const EditableMathInput: React.FC<EditableMathInputProps> = ({ onInput }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mathfield: any;
    let annule = false;

    // MathLive utilise le DOM : on ne le charge que côté navigateur.
    // L'import porte sur le paquet lui-même. Viser un fichier interne
    // (mathlive/dist/…) ne fonctionne pas : le champ « exports » du paquet
    // ne publie que « mathlive », « mathlive/ssr », « mathlive/vue » et ses
    // deux feuilles de style.
    (async () => {
      const { MathfieldElement } = await import('mathlive');
      if (annule) return;

      mathfield = new MathfieldElement({
        smartFence: true,
        smartMode: true,
      });

      // Remplace l'ancienne option virtualKeyboardMode, retirée de MathLive :
      // le clavier virtuel ne s'ouvre que sur demande de l'utilisateur.
      mathfield.mathVirtualKeyboardPolicy = 'manual';

      mathfield.className = 'math-input';
      mathfield.value = '';

      mathfield.addEventListener('input', () => {
        onInput?.(mathfield.value);
      });

      if (containerRef.current) {
        containerRef.current.replaceWith(mathfield);
      }
    })();

    return () => {
      annule = true;
      if (mathfield) {
        mathfield.remove();
      }
    };
  }, [onInput]);

  return <div ref={containerRef} />;
};

export default EditableMathInput;
