const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');
const { resolveCoupon } = require('../utils/pricing');

// GET /api/coupons -> active coupons to show as offers
exports.listCoupons = asyncHandler(async (req, res) => {
  const now = new Date();
  const coupons = await Coupon.find({ isActive: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }] }).select('-__v');
  res.json(coupons);
});

// POST /api/coupons/validate { code, itemTotal }
exports.validateCoupon = asyncHandler(async (req, res) => {
  const { code, itemTotal } = req.body;
  const { coupon, discount } = await resolveCoupon(code, Number(itemTotal) || 0, req.user._id);
  res.json({ code: coupon.code, description: coupon.description, discount });
});
