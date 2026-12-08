const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');

const signToken = (user) => {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'customer', phone = '' } = req.body;

    if (role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Admin role cannot be self-registered.',
        data: null,
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email already exists.',
        data: null,
      });
    }

    const user = await User.create({ name, email, password, role, phone });
    const token = signToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
        data: null,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Contact the administrator.',
        data: null,
      });
    }

    const token = signToken(user);
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMe = async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === 'artisan') {
      profile = await ArtisanProfile.findOne({ user: req.user._id });
    }
    return res.status(200).json({
      success: true,
      message: 'Current user profile fetched.',
      data: {
        user: sanitizeUser(req.user),
        artisanProfile: profile,
      },
    });
  } catch (error) {
    next(error);
  }
};