// Couleur et initiales d'une marque : servent de visuel aux cartes (pas d'images de produits à gérer).
const COLORS = {
  Apple: ['#1f2937', '#6b7280'],
  Samsung: ['#1e3a8a', '#3b82f6'],
  Xiaomi: ['#c2410c', '#fb923c'],
  Oppo: ['#065f46', '#34d399'],
  Realme: ['#a16207', '#facc15'],
  Infinix: ['#0f766e', '#2dd4bf'],
  Tecno: ['#1d4ed8', '#60a5fa'],
  Honor: ['#3730a3', '#818cf8'],
  Google: ['#047857', '#4ade80'],
  Motorola: ['#7c2d12', '#f97316'],
};

export function brandGradient(brand) {
  const [from, to] = COLORS[brand] || ['#4f46e5', '#06b6d4'];
  return `linear-gradient(135deg, ${from}, ${to})`;
}

export function brandInitials(brand = '') {
  return brand.slice(0, 2).toUpperCase();
}
