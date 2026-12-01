/**
 * Utilitaires partagés pour les propriétés (tags, ville, etc.).
 * Utilisés dans FavoritesCards, FavoritesTable, et potentiellement d'autres composants.
 */

/** Retourne le type de tag Element Plus selon le type de propriété */
export function getPropertyTypeTagType(
  propertyType: string | undefined
): 'success' | 'info' | 'warning' | 'danger' | undefined {
  if (!propertyType) return undefined;

  switch (propertyType.toLowerCase()) {
    case 'maison':
      return 'success';
    case 'appartement':
      return 'info';
    case 'immeuble':
      return 'warning';
    case 'terrain':
      return 'danger';
    default:
      return undefined;
  }
}

export function getPropertyCity(property: {
  city?: string | null;
  nom_commune?: string | null;
}): string {
  return property.city || property.nom_commune || '';
}
