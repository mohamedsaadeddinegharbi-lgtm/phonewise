const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { preferencesSchema } = require('../services/criteria');
const ctrl = require('../controllers/recommendationController');

// Réservé aux utilisateurs connectés ; les préférences sont vérifiées avant le contrôleur
router.post('/', auth, validate({ body: preferencesSchema }), a(ctrl.getRecommendations));

module.exports = router;
