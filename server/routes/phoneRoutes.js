const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth, isAdmin } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const ctrl = require('../controllers/phoneController');

const { phoneSchemas: s } = ctrl;

// Lecture : publique
router.get('/', validate({ query: s.listQuery }), a(ctrl.list));
// Placée avant '/:id' : sinon Express prendrait « display » pour un identifiant
router.get('/dispaly', validate({ query: s.displayQuery }), a(ctrl.listByDisplay));
router.get('/:id', validate({ params: s.idParam }), a(ctrl.getOne));

// Écriture : jeton valide + rôle admin
router.post('/', auth, isAdmin, validate({ body: s.create }), a(ctrl.create));
router.put('/:id', auth, isAdmin, validate({ params: s.idParam, body: s.update }), a(ctrl.update));
router.delete('/:id', auth, isAdmin, validate({ params: s.idParam }), a(ctrl.remove));

module.exports = router;
