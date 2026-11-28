const priceFormatter = new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 0 });

export function formatPrice(value) {
  return `${priceFormatter.format(Number(value))} DT`;
}
