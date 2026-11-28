const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth, isAdmin } = require('../middleware/auth');
const ctrl = require('../controllers/phoneController');

// Lecture : publique
router.get('/', a(ctrl.list));
router.get('/:id', a(ctrl.getOne));

// Écriture : jeton valide + rôle admin
router.post('/', auth, isAdmin, a(ctrl.create));
router.put('/:id', auth, isAdmin, a(ctrl.update));
router.delete('/:id', auth, isAdmin, a(ctrl.remove));

module.exports = router;
