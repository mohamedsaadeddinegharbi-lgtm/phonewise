const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/recommendationController');

// Réservé aux utilisateurs connectés
router.post('/', auth, a(ctrl.getRecommendations));

module.exports = router;
