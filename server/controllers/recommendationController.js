const Phone = require('../models/phoneModel');
const { normalizePreferences } = require('../services/criteria');
const { recommend } = require('../services/sawService');

// POST /api/recommendations
// Corps (déjà validé par le middleware) : { budget, os, require5g, weights: { performance, camera, ... } }
async function getRecommendations(req, res) {
  const prefs = normalizePreferences(req.valid.body);
  const catalogue = await Phone.findAll();
  return res.json(recommend(catalogue, prefs));
}

module.exports = { getRecommendations };
