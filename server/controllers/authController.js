const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');
const generateToken = require('../utils/generateToken');

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, addresses: u.addresses });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required');
  if (await User.findOne({ email: email.toLowerCase().trim() })) throw httpError(409, 'An account with this email already exists');
  const user = await User.create({ name, email, password, phone }); // role is always "user"
  res.status(201).json({ token: generateToken(user._id), user: publicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password || ''))) throw httpError(401, 'Incorrect email or password');
  res.json({ token: generateToken(user._id), user: publicUser(user) });
});

exports.getMe = (req, res) => res.json({ user: publicUser(req.user) });

exports.updateMe = asyncHandler(async (req, res) => {
  if (req.body.name) req.user.name = req.body.name;
  if (req.body.phone !== undefined) req.user.phone = req.body.phone;
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

exports.addAddress = asyncHandler(async (req, res) => {
  req.user.addresses.push(req.body);
  await req.user.save();
  res.status(201).json({ addresses: req.user.addresses });
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  req.user.addresses.pull(req.params.addressId);
  await req.user.save();
  res.json({ addresses: req.user.addresses });
});
