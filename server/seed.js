require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const MenuItem = require('./models/MenuItem');
const Coupon = require('./models/Coupon');
const Order = require('./models/Order');
const { buildBill } = require('./utils/pricing');

const img = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;
const P = {
  pizza: 'photo-1513104890138-7c749659a591', margherita: 'photo-1574071318508-1cdbab80d002',
  pasta: 'photo-1621996346565-e3dbc646d9a9', garlic: 'photo-1573140247632-f8fd74997d5c',
  burger: 'photo-1568901346375-23c9450c58cd', fries: 'photo-1573080496219-bb080dd4f877',
  biryani: 'photo-1563379091339-03b21ab4a4f8', curry: 'photo-1631452180519-c014fe946bc7',
  kebab: 'photo-1599487488170-d11ec9c172f0', naan: 'photo-1565557623262-b51c2513a641',
  noodles: 'photo-1585032226651-759b368d7246', rice: 'photo-1603133872878-684f208fb84b',
  momos: 'photo-1534422298391-e4f8c172dddb', dosa: 'photo-1589301760014-d929f3979dbc',
  cake: 'photo-1578985545062-69928b1d9587', brownie: 'photo-1606313564200-e75d5e30476c',
  icecream: 'photo-1563805042-7684c019e1cb', sandwich: 'photo-1528735602780-2552fd46c7af',
  salad: 'photo-1512621776951-a57141f2eefd', chicken: 'photo-1598103442097-8b74394b95c6',
};

// item: [name, price, category, isVeg, imageKey, isBestseller?]
const DATA = [
  { name: 'Slice of Napoli', hero: 'pizza', cuisines: ['Pizza', 'Italian'], rating: 4.4, ratingCount: 2300, deliveryTime: 30, costForTwo: 500, isPureVeg: false, offer: '50% OFF up to ₹100', area: 'Bandra West', address: '12 Hill Road, Bandra West, Mumbai',
    items: [['Margherita Pizza', 249, 'Pizzas', true, 'margherita', true], ['Farmhouse Pizza', 329, 'Pizzas', true, 'pizza'], ['Pepperoni Feast', 399, 'Pizzas', false, 'pizza', true], ['Garlic Bread with Cheese', 149, 'Sides', true, 'garlic'], ['Penne Arrabbiata', 269, 'Pasta', true, 'pasta'], ['Choco Lava Cake', 109, 'Desserts', true, 'cake']] },
  { name: 'Biryani Bazaar', hero: 'biryani', cuisines: ['Biryani', 'Mughlai'], rating: 4.3, ratingCount: 4100, deliveryTime: 35, costForTwo: 450, isPureVeg: false, offer: 'Flat ₹100 OFF above ₹599', area: 'Andheri East', address: '8 Chakala Road, Andheri East, Mumbai',
    items: [['Hyderabadi Chicken Dum Biryani', 289, 'Biryani', false, 'biryani', true], ['Mutton Biryani', 389, 'Biryani', false, 'biryani'], ['Veg Dum Biryani', 219, 'Biryani', true, 'rice'], ['Chicken 65', 229, 'Starters', false, 'chicken'], ['Paneer Tikka', 249, 'Starters', true, 'kebab'], ['Double Ka Meetha', 99, 'Desserts', true, 'brownie']] },
  { name: 'Burger Barn', hero: 'burger', cuisines: ['Burgers', 'American', 'Fast Food'], rating: 4.1, ratingCount: 1800, deliveryTime: 25, costForTwo: 350, isPureVeg: false, offer: '20% OFF up to ₹80', area: 'Powai', address: '4 Hiranandani Gardens, Powai, Mumbai',
    items: [['Classic Veg Burger', 129, 'Burgers', true, 'burger'], ['Crispy Chicken Burger', 179, 'Burgers', false, 'burger', true], ['Double Cheese Smash', 229, 'Burgers', false, 'burger'], ['Peri Peri Fries', 99, 'Sides', true, 'fries', true], ['Grilled Veg Sandwich', 119, 'Sandwiches', true, 'sandwich'], ['Oreo Shake', 139, 'Beverages', true, 'icecream']] },
  { name: 'Dragon Wok', hero: 'noodles', cuisines: ['Chinese', 'Asian'], rating: 4.2, ratingCount: 2900, deliveryTime: 40, costForTwo: 500, isPureVeg: false, offer: 'Free delivery', area: 'Lower Parel', address: '21 Senapati Bapat Marg, Lower Parel, Mumbai',
    items: [['Veg Hakka Noodles', 189, 'Noodles & Rice', true, 'noodles', true], ['Chicken Schezwan Noodles', 219, 'Noodles & Rice', false, 'noodles'], ['Chicken Fried Rice', 209, 'Noodles & Rice', false, 'rice'], ['Veg Manchurian', 199, 'Starters', true, 'chicken'], ['Chilli Chicken', 249, 'Starters', false, 'chicken', true], ['Steamed Veg Momos', 149, 'Momos', true, 'momos']] },
  { name: 'Sweet Tooth Creamery', hero: 'icecream', cuisines: ['Desserts', 'Ice Cream', 'Bakery'], rating: 4.6, ratingCount: 1500, deliveryTime: 20, costForTwo: 300, isPureVeg: true, offer: '₹75 OFF above ₹299', area: 'Juhu', address: '3 Juhu Tara Road, Juhu, Mumbai',
    items: [['Belgian Chocolate Cake Slice', 149, 'Cakes', true, 'cake', true], ['Red Velvet Pastry', 129, 'Cakes', true, 'cake'], ['Walnut Brownie with Ice Cream', 179, 'Brownies', true, 'brownie', true], ['Butterscotch Sundae', 159, 'Ice Cream', true, 'icecream'], ['Kulfi Falooda', 139, 'Ice Cream', true, 'icecream'], ['Hot Fudge Waffle', 169, 'Waffles', true, 'brownie']] },
  { name: 'Dosa Darbar', hero: 'dosa', cuisines: ['South Indian', 'Dosa'], rating: 4.5, ratingCount: 3600, deliveryTime: 25, costForTwo: 250, isPureVeg: true, offer: '30% OFF up to ₹75', area: 'Matunga', address: '15 Cadell Road, Matunga, Mumbai',
    items: [['Masala Dosa', 119, 'Dosas', true, 'dosa', true], ['Mysore Masala Dosa', 139, 'Dosas', true, 'dosa'], ['Idli Sambar (3 pcs)', 89, 'Breakfast', true, 'dosa'], ['Medu Vada (2 pcs)', 99, 'Breakfast', true, 'dosa'], ['Rava Upma', 89, 'Breakfast', true, 'rice'], ['Filter Coffee', 49, 'Beverages', true, 'brownie']] },
  { name: 'Punjab Tadka', hero: 'curry', cuisines: ['North Indian', 'Punjabi', 'Tandoor'], rating: 3.9, ratingCount: 5200, deliveryTime: 45, costForTwo: 600, isPureVeg: false, offer: '', area: 'Dadar', address: '40 Gokhale Road, Dadar, Mumbai',
    items: [['Butter Chicken', 329, 'Mains', false, 'curry', true], ['Dal Makhani', 219, 'Mains', true, 'curry'], ['Paneer Butter Masala', 269, 'Mains', true, 'curry', true], ['Butter Naan', 49, 'Breads', true, 'naan'], ['Tandoori Chicken (Half)', 299, 'Starters', false, 'kebab'], ['Chicken Tikka', 289, 'Starters', false, 'kebab']] },
  { name: 'Green Bowl', hero: 'salad', cuisines: ['Healthy', 'Salads', 'Continental'], rating: 4.4, ratingCount: 980, deliveryTime: 30, costForTwo: 400, isPureVeg: true, offer: '15% OFF', area: 'Colaba', address: '9 Colaba Causeway, Colaba, Mumbai',
    items: [['Greek Salad Bowl', 219, 'Bowls', true, 'salad', true], ['Quinoa Power Bowl', 279, 'Bowls', true, 'salad'], ['Grilled Paneer Sandwich', 189, 'Sandwiches', true, 'sandwich'], ['Avocado Toast', 229, 'Sandwiches', true, 'sandwich', true], ['Fresh Fruit Bowl', 159, 'Bowls', true, 'salad'], ['Cold Pressed Orange Juice', 129, 'Beverages', true, 'icecream']] },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User, Restaurant, MenuItem, Coupon, Order].map((m) => m.deleteMany({})));

  await User.create({ name: 'Admin', email: 'admin@foodie.com', password: 'Admin@123', role: 'admin', phone: '9000000001' });
  const demo = await User.create({
    name: 'Demo User', email: 'demo@foodie.com', password: 'Demo@123', phone: '9000000002',
    addresses: [{ label: 'Home', line1: '402, Sea View Apartments, Carter Road', landmark: 'Near Joggers Park', city: 'Mumbai', pincode: '400050' }],
  });

  await Coupon.insertMany([
    { code: 'WELCOME50', description: '50% OFF up to ₹100 on your first order', type: 'percent', value: 50, minOrder: 199, maxDiscount: 100, firstOrderOnly: true },
    { code: 'FLAT100', description: 'Flat ₹100 OFF on orders above ₹599', type: 'flat', value: 100, minOrder: 599 },
    { code: 'SAVE20', description: '20% OFF up to ₹80 on orders above ₹299', type: 'percent', value: 20, minOrder: 299, maxDiscount: 80 },
  ]);

  const restaurants = [];
  for (const { items, hero, ...r } of DATA) {
    const doc = await Restaurant.create({ ...r, image: img(P[hero]) });
    restaurants.push(doc);
    await MenuItem.insertMany(
      items.map(([name, price, category, isVeg, key, isBestseller]) => ({
        restaurant: doc._id, name, price, category, isVeg, image: img(P[key]), isBestseller: !!isBestseller,
        description: `${name} freshly prepared by ${doc.name}.`,
      }))
    );
  }

  // one past order so Order History isn't empty for the demo user
  const first = restaurants[0];
  const picks = (await MenuItem.find({ restaurant: first._id }).limit(2)).map((m, i) => ({
    menuItem: m._id, name: m.name, price: m.price, quantity: i + 1, isVeg: m.isVeg,
  }));
  const itemTotal = picks.reduce((s, l) => s + l.price * l.quantity, 0);
  await Order.create({
    user: demo._id, restaurant: first._id, items: picks, address: demo.addresses[0].toObject(),
    bill: buildBill(itemTotal, 0), paymentMethod: 'COD', paymentStatus: 'paid', status: 'delivered',
    statusHistory: ['placed', 'preparing', 'out_for_delivery', 'delivered'].map((status) => ({ status })),
  });

  console.log(`Seeded ${restaurants.length} restaurants, menu items, 3 coupons, 2 users and 1 order.`);
  console.log('Admin: admin@foodie.com / Admin@123   |   Demo: demo@foodie.com / Demo@123');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
