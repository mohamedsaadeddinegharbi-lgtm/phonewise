const priceFormatter = new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 0 });

// Définition de l'écran : code stocké en base → libellé affiché
export const RESOLUTION_LABELS = { HD: 'HD+', FHD: 'Full HD+', QHD: 'Quad HD+' };
export const resolutionLabel = (code) => RESOLUTION_LABELS[code] || null;

export function formatPrice(value) {
  return `${priceFormatter.format(Number(value))} DT`;
}
