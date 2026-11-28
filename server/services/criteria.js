// Base commune des méthodes d'aide à la décision (SAW, ELECTRE...).
//
// - les 6 critères et leurs libellés d'explication ;
// - la normalisation min-max des caractéristiques (0 = plus faible valeur du catalogue, 1 = plus forte) ;
// - le filtrage par contraintes (budget, système, 5G) ;
// - le schéma de validation et la mise en forme des préférences envoyées par l'utilisateur.
//
// Une nouvelle méthode de décision réutilise ce fichier sans le modifier.

const CRITERIA = ['performance', 'camera', 'battery', 'display', 'storage', 'price'];
const DEFAULT_WEIGHT = 3;
const MAX_WEIGHT = 5;

// Normalisation min-max : 0 = plus faible valeur du catalogue, 1 = plus forte
function normalizer(values) {
  const valid = values.filter((v) => typeof v === 'number' && !Number.isNaN(v));
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  return (v) => {
    if (typeof v !== 'number' || Number.isNaN(v)) return 0;
    if (max === min) return 1;
    return (v - min) / (max - min);
  };
}

const avg = (...xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

// Calcule, pour chaque téléphone, la valeur normalisée de chaque critère
function scoreCriteria(phones) {
  const num = (p, k) => (p[k] === null || p[k] === undefined ? NaN : Number(p[k]));
  const n = {};
  for (const key of ['ram_gb', 'release_year', 'battery_mah', 'screen_inches', 'refresh_rate_hz', 'storage_gb', 'price_tnd']) {
    n[key] = normalizer(phones.map((p) => num(p, key)));
  }
  // L'appareil photo est pris en logarithme : 200 MP n'est pas 4 fois meilleur que 50 MP
  n.camera = normalizer(phones.map((p) => Math.log(num(p, 'main_camera_mp'))));

  return (p) => ({
    performance: avg(n.ram_gb(num(p, 'ram_gb')), n.release_year(num(p, 'release_year'))),
    camera: n.camera(Math.log(num(p, 'main_camera_mp'))),
    battery: n.battery_mah(num(p, 'battery_mah')),
    display: avg(n.screen_inches(num(p, 'screen_inches')), n.refresh_rate_hz(num(p, 'refresh_rate_hz'))),
    storage: n.storage_gb(num(p, 'storage_gb')),
    price: 1 - n.price_tnd(num(p, 'price_tnd')), // moins cher = meilleur
  });
}

const REASONS = {
  performance: (p) => `Performances : ${p.ram_gb} Go de RAM, modèle ${p.release_year}`,
  camera: (p) => `Appareil photo de ${p.main_camera_mp} MP`,
  battery: (p) => `Grande autonomie : batterie de ${p.battery_mah} mAh`,
  display: (p) => `Écran de ${p.screen_inches} pouces à ${p.refresh_rate_hz} Hz`,
  storage: (p) => `${p.storage_gb} Go de stockage`,
  price: (p) => `Prix avantageux : ${Number(p.price_tnd)} DT`,
};

const CRITERIA_LABELS = {
  performance: 'Performances',
  camera: 'Appareil photo',
  battery: 'Autonomie',
  display: 'Écran',
  storage: 'Stockage',
  price: 'Prix',
};

// Garde les téléphones qui respectent les contraintes de l'utilisateur
function applyConstraints(catalogue, prefs) {
  return catalogue.filter((p) =>
    (prefs.budget === undefined || Number(p.price_tnd) <= prefs.budget)
    && (!prefs.os || p.os === prefs.os)
    && (!prefs.require5g || Boolean(p.has_5g)));
}

// Schéma de validation du corps de POST /api/recommendations (voir middleware/validate.js)
const preferencesSchema = {
  method: { type: 'enum', values: ['SAW', 'ELECTRE', 'BOTH'], label: 'Méthode' },
  thresholds: {
    type: 'object',
    label: 'Seuils',
    schema: {
      c: { type: 'number', min: 0.5, max: 1, label: 'Seuil de concordance' },
      d: { type: 'number', min: 0, max: 1, label: 'Seuil de discordance' },
    },
  },
  budget: { type: 'number', min: 1, label: 'Budget' },
  os: { type: 'enum', values: ['Android', 'iOS'], label: 'Système' },
  require5g: { type: 'boolean', label: '5G obligatoire' },
  weights: {
    type: 'object',
    label: 'Priorités',
    schema: Object.fromEntries(CRITERIA.map((c) => [c, { type: 'int', min: 0, max: MAX_WEIGHT, label: CRITERIA_LABELS[c] }])),
  },
};

// Complète les préférences validées : poids absent = 3 ; si tout est à 0, tous les critères comptent autant
function normalizePreferences(valid = {}) {
  const prefs = { require5g: valid.require5g === true || valid.require5g === 'true', weights: {} };
  if (valid.budget !== undefined && valid.budget !== '' && valid.budget !== null) prefs.budget = Number(valid.budget);
  if (valid.os) prefs.os = valid.os;

  const weights = valid.weights || {};
  for (const c of CRITERIA) {
    prefs.weights[c] = weights[c] === undefined ? DEFAULT_WEIGHT : Number(weights[c]);
  }
  if (CRITERIA.every((c) => prefs.weights[c] === 0)) {
    CRITERIA.forEach((c) => { prefs.weights[c] = 1; });
  }
  return prefs;
}

module.exports = {
  CRITERIA,
  CRITERIA_LABELS,
  DEFAULT_WEIGHT,
  MAX_WEIGHT,
  REASONS,
  scoreCriteria,
  applyConstraints,
  preferencesSchema,
  normalizePreferences,
};
