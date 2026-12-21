const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const SORTS = {
  rating: { rating: -1 },
  time: { deliveryTime: 1 },
  costLow: { costForTwo: 1 },
  costHigh: { costForTwo: -1 },
};

// GET /api/restaurants?q=&cuisine=&veg=true&rating=4&maxTime=30&sort=rating|time|costLow|costHigh
exports.getRestaurants = asyncHandler(async (req, res) => {
  const { q, cuisine, veg, rating, maxTime, sort } = req.query;
  const filter = {};

  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    const idsFromDishes = await MenuItem.distinct('restaurant', { name: rx });
    filter.$or = [{ name: rx }, { cuisines: rx }, { area: rx }, { _id: { $in: idsFromDishes } }];
  }
  if (cuisine) filter.cuisines = new RegExp(`^${escapeRegex(cuisine)}$`, 'i');
  if (veg === 'true') filter.isPureVeg = true;
  if (rating) filter.rating = { $gte: Number(rating) };
  if (maxTime) filter.deliveryTime = { $lte: Number(maxTime) };

  const restaurants = await Restaurant.find(filter).sort(SORTS[sort] || SORTS.rating);
  res.json(restaurants);
});

// GET /api/restaurants/:id  -> restaurant + full menu (client groups by category)
exports.getRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) throw httpError(404, 'Restaurant not found');
  const menu = await MenuItem.find({ restaurant: restaurant._id }).sort({ category: 1, isBestseller: -1, name: 1 });
  res.json({ restaurant, menu });
});

exports.createRestaurant = asyncHandler(async (req, res) => {
  res.status(201).json(await Restaurant.create(req.body));
});

exports.updateRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!restaurant) throw httpError(404, 'Restaurant not found');
  res.json(restaurant);
});

exports.deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
  if (!restaurant) throw httpError(404, 'Restaurant not found');
  await MenuItem.deleteMany({ restaurant: restaurant._id });
  res.json({ message: 'Restaurant and its menu deleted' });
});
