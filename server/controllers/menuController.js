const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

exports.createMenuItem = asyncHandler(async (req, res) => {
  if (!(await Restaurant.exists({ _id: req.body.restaurant }))) throw httpError(404, 'Restaurant not found');
  res.status(201).json(await MenuItem.create(req.body));
});

exports.updateMenuItem = asyncHandler(async (req, res) => {
  const { restaurant, ...changes } = req.body; // an item can't be moved between restaurants
  const item = await MenuItem.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true });
  if (!item) throw httpError(404, 'Menu item not found');
  res.json(item);
});

exports.deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) throw httpError(404, 'Menu item not found');
  res.json({ message: 'Menu item deleted' });
});
