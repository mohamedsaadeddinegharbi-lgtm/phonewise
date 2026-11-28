// ROUTER : associe chaque URL à la bonne fonction du Controller.
const router = require('express').Router();
const a = require('../middleware/asyncHandler');
const { auth } = require('../middleware/auth');
const ctrl = require('../controllers/authController');

router.post('/register', a(ctrl.register));
router.post('/login', a(ctrl.login));
router.get('/me', auth, ctrl.me);

module.exports = router;
