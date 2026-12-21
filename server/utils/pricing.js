const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const httpError = require('./httpError');

const DELIVERY_FEE = 40;
const FREE_DELIVERY_ABOVE = 499;
const GST_RATE = 0.05;
const round = (n) => Math.round(n * 100) / 100;

// Finds a coupon, checks every rule, and returns the rupee discount.
async function resolveCoupon(code, itemTotal, userId) {
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase().trim() });
  if (!coupon) throw httpError(400, 'Invalid coupon code');
  if (!coupon.isActive) throw httpError(400, 'This coupon is no longer active');
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw httpError(400, 'This coupon has expired');
  if (itemTotal < coupon.minOrder)
    throw httpError(400, `Add items worth ₹${coupon.minOrder - itemTotal} more to use ${coupon.code}`);
  if (coupon.firstOrderOnly) {
    const past = await Order.countDocuments({ user: userId, status: { $ne: 'cancelled' } });
    if (past > 0) throw httpError(400, `${coupon.code} is valid on your first order only`);
  }
  let discount = coupon.type === 'percent' ? (itemTotal * coupon.value) / 100 : coupon.value;
  if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
  return { coupon, discount: round(Math.min(discount, itemTotal)) };
}

function buildBill(itemTotal, discount = 0) {
  const deliveryFee = itemTotal === 0 || itemTotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const gst = round((itemTotal - discount) * GST_RATE);
  return { itemTotal, discount, deliveryFee, gst, total: round(itemTotal - discount + deliveryFee + gst) };
}

module.exports = { resolveCoupon, buildBill };
