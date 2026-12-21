const mongoose = require('mongoose');

const STATUSES = ['placed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    items: [
      {
        menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
        name: String,
        price: Number,
        quantity: Number,
        isVeg: Boolean,
        _id: false,
      },
    ],
    address: {
      label: String,
      line1: { type: String, required: true },
      landmark: String,
      city: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    couponCode: { type: String, default: '' },
    bill: { itemTotal: Number, discount: Number, deliveryFee: Number, gst: Number, total: Number },
    paymentMethod: { type: String, enum: ['COD', 'MOCK'], default: 'COD' },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    status: { type: String, enum: STATUSES, default: 'placed' },
    statusHistory: [{ status: { type: String, enum: STATUSES }, at: { type: Date, default: Date.now }, _id: false }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
module.exports.STATUSES = STATUSES;
