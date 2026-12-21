const router = require('express').Router();
const c = require('../controllers/couponController');
const { protect } = require('../middleware/auth');

router.get('/', c.listCoupons);
router.post('/validate', protect, c.validateCoupon);

module.exports = router;
