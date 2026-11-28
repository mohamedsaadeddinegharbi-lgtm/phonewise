// Méthode SAW (Simple Additive Weighting) : somme pondérée.
//
// 1. Filtrage par contraintes : budget maximum, système, 5G obligatoire.
// 2. Normalisation min-max de chaque critère entre 0 et 1 (sur tout le catalogue),
//    pour pouvoir comparer des unités différentes (Go, mAh, MP, DT...).
// 3. Score = somme pondérée des critères normalisés, ramenée sur 100.
// 4. Explication : les critères qui contribuent le plus au score de chaque téléphone.
const {
  CRITERIA, REASONS, scoreCriteria, applyConstraints, minimumsReason,
} = require('./criteria');

function recommend(catalogue, prefs, limit = 5) {
  const criteriaOf = scoreCriteria(catalogue);
  const totalWeight = CRITERIA.reduce((s, c) => s + prefs.weights[c], 0);

  const candidates = applyConstraints(catalogue, prefs);
  const requirements = minimumsReason(prefs);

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
    if (requirements) reasons.push(requirements);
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

module.exports = { recommend };
