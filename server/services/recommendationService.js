// Moteur de recommandation multicritère : méthode SAW (Simple Additive Weighting).
//
// 1. Filtrage par contraintes : budget maximum, système, 5G obligatoire.
// 2. Normalisation min-max de chaque critère entre 0 et 1 (sur tout le catalogue),
//    pour pouvoir comparer des unités différentes (Go, mAh, MP, DT...).
// 3. Score = somme pondérée des critères normalisés, ramenée sur 100.
// 4. Explication : les critères qui contribuent le plus au score de chaque téléphone.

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

// Vérifie et complète les préférences envoyées par l'utilisateur
function validatePreferences(body = {}) {
  const prefs = { weights: {} };

  if (body.budget !== undefined && body.budget !== '' && body.budget !== null) {
    const budget = Number(body.budget);
    if (Number.isNaN(budget) || budget <= 0) return { error: 'Le budget doit être un nombre positif' };
    prefs.budget = budget;
  }
  if (body.os !== undefined && body.os !== '') {
    if (!['Android', 'iOS'].includes(body.os)) return { error: 'Le système doit être Android ou iOS' };
    prefs.os = body.os;
  }
  prefs.require5g = body.require5g === true || body.require5g === 'true';

  const weights = body.weights || {};
  for (const c of CRITERIA) {
    const w = weights[c] === undefined ? DEFAULT_WEIGHT : Number(weights[c]);
    if (!Number.isInteger(w) || w < 0 || w > MAX_WEIGHT) {
      return { error: `Le poids « ${c} » doit être un entier entre 0 et ${MAX_WEIGHT}` };
    }
    prefs.weights[c] = w;
  }
  // Si l'utilisateur met tout à 0, tous les critères comptent autant
  if (CRITERIA.every((c) => prefs.weights[c] === 0)) {
    CRITERIA.forEach((c) => { prefs.weights[c] = 1; });
  }
  return { prefs };
}

function recommend(catalogue, prefs, limit = 5) {
  const criteriaOf = scoreCriteria(catalogue);
  const totalWeight = CRITERIA.reduce((s, c) => s + prefs.weights[c], 0);

  const candidates = catalogue.filter((p) =>
    (prefs.budget === undefined || Number(p.price_tnd) <= prefs.budget)
    && (!prefs.os || p.os === prefs.os)
    && (!prefs.require5g || Boolean(p.has_5g)));

  const ranked = candidates.map((p) => {
    const criteria = criteriaOf(p);
    const contributions = CRITERIA.map((c) => ({ c, value: (prefs.weights[c] * criteria[c]) / totalWeight }));
    const score = contributions.reduce((s, x) => s + x.value, 0) * 100;

    // Les raisons : critères importants pour l'utilisateur (poids > 0) où le téléphone est bon (>= 0,6)
    const reasons = contributions
      .filter(({ c }) => prefs.weights[c] > 0 && criteria[c] >= 0.6)
      .sort((a, b) => b.value - a.value)
      .slice(0, 3)
      .map(({ c }) => REASONS[c](p));
    if (prefs.budget !== undefined) {
      reasons.push(`Dans votre budget : ${Number(p.price_tnd)} DT sur ${prefs.budget} DT`);
    }
    if (reasons.length === 0) reasons.push('Bon compromis sur l’ensemble des critères');

    return {
      ...p,
      score: Math.round(score * 10) / 10,
      criteria: Object.fromEntries(CRITERIA.map((c) => [c, Math.round(criteria[c] * 100)])),
      reasons,
    };
  });

  ranked.sort((a, b) => b.score - a.score || Number(a.price_tnd) - Number(b.price_tnd));

  return {
    method: 'SAW (Simple Additive Weighting)',
    preferences: prefs,
    candidates: candidates.length,
    results: ranked.slice(0, limit),
  };
}

module.exports = { recommend, validatePreferences, CRITERIA };
