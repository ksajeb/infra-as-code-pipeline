const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.post('/', c.createOrder);
router.get('/mine', c.getMyOrders);

// admin routes must come before '/:id'
router.get('/admin/all', adminOnly, c.getAllOrders);
router.get('/admin/stats', adminOnly, c.getStats);
router.put('/:id/status', adminOnly, c.updateOrderStatus);

router.put('/:id/cancel', c.cancelOrder);
router.get('/:id', c.getOrder);

module.exports = router;
