const router = require('express').Router();
const c = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', c.register);
router.post('/login', c.login);
router.get('/me', protect, c.getMe);
router.put('/me', protect, c.updateMe);
router.post('/me/addresses', protect, c.addAddress);
router.delete('/me/addresses/:addressId', protect, c.deleteAddress);

module.exports = router;
