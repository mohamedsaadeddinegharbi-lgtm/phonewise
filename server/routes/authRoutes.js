// ROUTER : associe chaque URL à la bonne fonction du Controller.
const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const ctrl = require('../controllers/authController');

router.post('/register', validate({ body: ctrl.authSchemas.register }), a(ctrl.register));
router.post('/login', validate({ body: ctrl.authSchemas.login }), a(ctrl.login));
router.get('/me', auth, ctrl.me);

module.exports = router;
