// Méthode ELECTRE I : classement par surclassement.
//
// Pour chaque paire de téléphones (a, b), on se demande : « a est-il au moins aussi bon que b ? »
//  - concordance C(a,b) : part du poids total des critères où a fait au moins aussi bien que b ;
//  - discordance D(a,b) : le plus grand retard de a sur b, sur un critère où b fait mieux.
//    (les valeurs sont normalisées entre 0 et 1, donc l'amplitude de chaque critère vaut 1)
//  - a surclasse b si C(a,b) ≥ c (assez de critères d'accord) ET D(a,b) ≤ d (aucun veto trop fort).
//
// Classement : solde net = (nombre de modèles que a surclasse) − (nombre de modèles qui surclassent a) ;
// à égalité, le téléphone le moins souvent surclassé passe devant, puis le moins cher.
//
// Simplification assumée : ELECTRE I définit un « noyau » (ensemble de meilleurs choix), qui n'existe pas
// toujours lorsque le graphe de surclassement contient des cycles. Nous marquons plutôt comme
// « meilleurs choix » les téléphones qu'aucun autre ne surclasse (notOutranked), ce qui est toujours calculable.
const {
  CRITERIA, REASONS, scoreCriteria, applyConstraints, minimumsReason,
} = require('./criteria');

const DEFAULT_THRESHOLDS = { c: 0.7, d: 0.3 };
// Tolérance pour les comparaisons aux seuils : en virgule flottante, 1.0 - 0.7 vaut 0.30000000000000004
const EPSILON = 1e-9;

// Critères pris en compte : ceux dont le poids est strictement positif
const activeCriteria = (weights) => CRITERIA.filter((c) => weights[c] > 0);

function concordance(a, b, weights) {
  const active = activeCriteria(weights);
  const total = active.reduce((s, c) => s + weights[c], 0);
  if (total === 0) return 1;
  const agree = active.filter((c) => a[c] >= b[c] - EPSILON).reduce((s, c) => s + weights[c], 0);
  return agree / total;
}

function discordance(a, b, weights) {
  return activeCriteria(weights).reduce((max, c) => Math.max(max, b[c] - a[c]), 0);
}

// Matrice de surclassement : m[i][j] vaut true si l'alternative i surclasse l'alternative j
function outranking(matrix, weights, { c, d }) {
  return matrix.map((a, i) => matrix.map((b, j) =>
    i !== j && concordance(a, b, weights) >= c - EPSILON && discordance(a, b, weights) <= d + EPSILON));
}

// Explications d'un résultat
function explain(phone, index, { candidates, values, matrix, weights, strength }) {
  // Modèles surclassés, les plus « forts » d'abord (ceux qui surclassent eux-mêmes le plus de modèles)
  const beaten = candidates
    .map((p, j) => ({ p, j }))
    .filter(({ j }) => matrix[index][j])
    .sort((x, y) => strength[y.j] - strength[x.j])
    .map(({ p }) => p);
  const notOutranked = !matrix.some((row) => row[index]);
  const reasons = [];

  if (candidates.length === 1) {
    reasons.push('Le seul téléphone à respecter vos contraintes');
    return reasons;
  }
  if (notOutranked) reasons.push('Aucun modèle ne le surclasse');
  if (beaten.length > 0) {
    reasons.push(`Surclasse ${beaten.length} modèle(s) sur ${candidates.length - 1}`);
    reasons.push(`Meilleur que ${beaten.slice(0, 3).map((p) => p.model).join(', ')}`);

    // Critères où il fait au moins aussi bien que la majorité des modèles qu'il surclasse
    const beatenIdx = candidates.map((_, j) => j).filter((j) => matrix[index][j]);
    activeCriteria(weights)
      .filter((c) => beatenIdx.filter((j) => values[index][c] >= values[j][c]).length > beatenIdx.length / 2)
      .sort((x, y) => weights[y] - weights[x])
      .slice(0, 3)
      .forEach((c) => reasons.push(REASONS[c](phone)));
  }
  if (reasons.length === 0) reasons.push('Bon compromis : ni surclassé ni dominant');
  return reasons;
}

function rank(catalogue, prefs, thresholds = DEFAULT_THRESHOLDS, limit = 5) {
  const parameters = { ...DEFAULT_THRESHOLDS, ...thresholds };
  const criteriaOf = scoreCriteria(catalogue); // même normalisation que SAW (sur tout le catalogue)
  const candidates = applyConstraints(catalogue, prefs);
  const values = candidates.map(criteriaOf);
  const matrix = outranking(values, prefs.weights, parameters);
  const strength = matrix.map((row) => row.filter(Boolean).length); // nombre de modèles surclassés

  const ranked = candidates.map((p, i) => {
    const outranks = matrix[i].filter(Boolean).length;
    const outrankedBy = matrix.filter((row) => row[i]).length;
    return {
      ...p,
      netFlow: outranks - outrankedBy,
      outranks,
      outrankedBy,
      notOutranked: outrankedBy === 0,
      criteria: Object.fromEntries(CRITERIA.map((c) => [c, Math.round(values[i][c] * 100)])),
      reasons: [
        ...explain(p, i, { candidates, values, matrix, weights: prefs.weights, strength }),
        ...(minimumsReason(prefs) ? [minimumsReason(prefs)] : []),
      ],
    };
  });

  // Tri : solde net, puis le moins souvent surclassé, puis le moins cher
  ranked.sort((a, b) => b.netFlow - a.netFlow
    || a.outrankedBy - b.outrankedBy
    || Number(a.price_tnd) - Number(b.price_tnd));

  return {
    method: 'ELECTRE I (surclassement)',
    preferences: prefs,
    parameters,
    candidates: candidates.length,
    results: ranked.slice(0, limit),
  };
}

module.exports = {
  DEFAULT_THRESHOLDS, concordance, discordance, outranking, rank,
};
