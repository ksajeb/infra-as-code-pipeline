const router = require('express').Router();
const c = require('../controllers/menuController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.post('/', c.createMenuItem);
router.put('/:id', c.updateMenuItem);
router.delete('/:id', c.deleteMenuItem);

module.exports = router;
