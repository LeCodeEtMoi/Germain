/**
 * Utilitaires partagés par les composants d'interface.
 *
 * `cn` assemble des listes de classes CSS conditionnelles, puis résout les
 * conflits entre classes Tailwind : la dernière l'emporte. Sans cela,
 * « px-2 px-4 » laisserait les deux classes en place et le résultat
 * dépendrait de l'ordre des règles dans la feuille de style.
 *
 * Ce fichier est attendu sous le chemin « @/lib/utils » par les composants
 * de src/components/ui/ (button, input, label).
 */
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...entrees: ClassValue[]): string {
  return twMerge(clsx(entrees));
}
