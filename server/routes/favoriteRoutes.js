const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const ctrl = require('../controllers/favoriteController');

const byPhone = validate({ params: ctrl.favoriteSchemas.phoneParam });

// Toutes les routes exigent d'être connecté
router.use(auth);
router.get('/', a(ctrl.list));
router.post('/:phoneId', byPhone, a(ctrl.add));
router.delete('/:phoneId', byPhone, a(ctrl.remove));

module.exports = router;
