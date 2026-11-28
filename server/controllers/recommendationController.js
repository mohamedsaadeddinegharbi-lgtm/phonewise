const Phone = require('../models/phoneModel');
const { recommend, validatePreferences } = require('../services/recommendationService');

// POST /api/recommendations
// Corps : { budget, os, require5g, weights: { performance, camera, battery, display, storage, price } }
async function getRecommendations(req, res) {
  const { prefs, error } = validatePreferences(req.body || {});
  if (error) return res.status(400).json({ message: error });

  const catalogue = await Phone.findAll();
  return res.json(recommend(catalogue, prefs));
}

module.exports = { getRecommendations };
