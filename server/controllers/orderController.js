const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const { resolveCoupon, buildBill } = require('../utils/pricing');

const { STATUSES } = Order;

// POST /api/orders  { restaurantId, items:[{menuItemId, quantity}], address, couponCode, paymentMethod }
// Prices are always re-read from the database; the client's totals are never trusted.
exports.createOrder = asyncHandler(async (req, res) => {
  const { restaurantId, items, address, couponCode, paymentMethod = 'COD' } = req.body;
  if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your cart is empty');
  if (!address || !address.line1 || !address.city || !address.pincode) throw httpError(400, 'Please add a delivery address');
  if (!['COD', 'MOCK'].includes(paymentMethod)) throw httpError(400, 'Invalid payment method');

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant || !restaurant.isOpen) throw httpError(400, 'This restaurant is not accepting orders right now');

  const dbItems = await MenuItem.find({ _id: { $in: items.map((i) => i.menuItemId) }, restaurant: restaurant._id });
  const byId = new Map(dbItems.map((m) => [String(m._id), m]));

  const lines = items.map(({ menuItemId, quantity }) => {
    const m = byId.get(String(menuItemId));
    const qty = Number(quantity);
    if (!m || !m.isAvailable) throw httpError(400, 'An item in your cart is no longer available');
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw httpError(400, 'Quantity must be between 1 and 20');
    return { menuItem: m._id, name: m.name, price: m.price, quantity: qty, isVeg: m.isVeg };
  });

  const itemTotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
  let discount = 0;
  let appliedCode = '';
  if (couponCode) {
    const result = await resolveCoupon(couponCode, itemTotal, req.user._id);
    discount = result.discount;
    appliedCode = result.coupon.code;
  }

  const order = await Order.create({
    user: req.user._id,
    restaurant: restaurant._id,
    items: lines,
    address,
    couponCode: appliedCode,
    bill: buildBill(itemTotal, discount),
    paymentMethod,
    paymentStatus: paymentMethod === 'MOCK' ? 'paid' : 'pending', // mock gateway always succeeds
    statusHistory: [{ status: 'placed' }],
  });
  res.status(201).json(await order.populate('restaurant', 'name image'));
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).populate('restaurant', 'name image').sort({ createdAt: -1 });
  res.json(orders);
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('restaurant', 'name image area').populate('user', 'name email');
  const ownerId = order && String(order.user._id);
  if (!order || (ownerId !== String(req.user._id) && req.user.role !== 'admin')) throw httpError(404, 'Order not found');
  res.json(order);
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw httpError(404, 'Order not found');
  if (order.status !== 'placed') throw httpError(400, 'Order can only be cancelled before the restaurant starts preparing it');
  order.status = 'cancelled';
  order.statusHistory.push({ status: 'cancelled' });
  if (order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  await order.save();
  res.json(order);
});

// ---------- admin ----------
exports.getAllOrders = asyncHandler(async (req, res) => {
  const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {};
  const orders = await Order.find(filter)
    .populate('restaurant', 'name')
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .limit(200);
  res.json(orders);
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw httpError(400, `Status must be one of: ${STATUSES.join(', ')}`);
  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found');
  if (['delivered', 'cancelled'].includes(order.status)) throw httpError(400, `This order is already ${order.status}`);
  order.status = status;
  order.statusHistory.push({ status });
  if (status === 'delivered') order.paymentStatus = 'paid'; // cash collected
  if (status === 'cancelled' && order.paymentStatus === 'paid') order.paymentStatus = 'refunded';
  await order.save();
  res.json(order);
});

exports.getStats = asyncHandler(async (req, res) => {
  const [totalOrders, activeOrders, restaurants, customers, revenue] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ['placed', 'preparing', 'out_for_delivery'] } }),
    Restaurant.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Order.aggregate([{ $match: { status: 'delivered' } }, { $group: { _id: null, total: { $sum: '$bill.total' } } }]),
  ]);
  res.json({ totalOrders, activeOrders, restaurants, customers, revenue: revenue[0]?.total || 0 });
});
