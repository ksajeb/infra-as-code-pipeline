const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Restaurant name is required'], trim: true },
    image: { type: String, required: [true, 'Image is required'] },
    cuisines: { type: [String], validate: [(v) => v.length > 0, 'Add at least one cuisine'], index: true },
    rating: { type: Number, min: 0, max: 5, default: 4 },
    ratingCount: { type: Number, default: 0 },
    deliveryTime: { type: Number, required: true, min: 5 }, // minutes
    costForTwo: { type: Number, required: true, min: 0 },
    isPureVeg: { type: Boolean, default: false },
    offer: { type: String, default: '' }, // e.g. "50% OFF up to ₹100"
    area: { type: String, trim: true, default: '' },
    address: { type: String, trim: true, default: '' },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Restaurant', restaurantSchema);
