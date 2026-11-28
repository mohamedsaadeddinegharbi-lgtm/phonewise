const Phone = require('../models/phoneModel');
const { normalizePreferences } = require('../services/criteria');
const saw = require('../services/sawService');
const electre = require('../services/electreService');

// POST /api/recommendations
// Corps (déjà validé par le middleware) :
//   { method: 'SAW' | 'ELECTRE' | 'BOTH', budget, os, require5g,
//     weights: { performance, camera, battery, display, storage, price }, thresholds: { c, d } }
async function getRecommendations(req, res) {
  const { method = 'SAW', thresholds = {} } = req.valid.body;
  const prefs = normalizePreferences(req.valid.body);
  const catalogue = await Phone.findAll(); // chargé une seule fois, même pour BOTH

  switch (method) {
    case 'ELECTRE':
      return res.json(electre.rank(catalogue, prefs, thresholds));
    case 'BOTH': {
      const sawResult = saw.recommend(catalogue, prefs);
      const electreResult = electre.rank(catalogue, prefs, thresholds);
      const electreIds = new Set(electreResult.results.map((p) => p.id));
      const common = sawResult.results.map((p) => p.id).filter((id) => electreIds.has(id));
      return res.json({ saw: sawResult, electre: electreResult, common });
    }
    default:
      return res.json(saw.recommend(catalogue, prefs));
  }
}

module.exports = { getRecommendations };
