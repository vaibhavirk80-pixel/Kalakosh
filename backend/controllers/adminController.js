const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Enquiry = require('../models/Enquiry');

exports.getStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalArtisans,
      activeArtisans,
      totalCustomers,
      totalProducts,
      totalCategories,
      totalEnquiries,
      pendingEnquiries,
      respondedEnquiries,
      closedEnquiries,
      productsByCategory,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'artisan' }),
      User.countDocuments({ role: 'artisan', isActive: true }),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments(),
      Category.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'pending' }),
      Enquiry.countDocuments({ status: 'responded' }),
      Enquiry.countDocuments({ status: 'closed' }),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'cat',
          },
        },
        { $unwind: { path: '$cat', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 0,
            category: { $ifNull: ['$cat.name', 'Uncategorized'] },
            count: 1,
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      message: 'Admin dashboard statistics fetched successfully.',
      data: {
        users: {
          total: totalUsers,
          artisans: totalArtisans,
          activeArtisans,
          customers: totalCustomers,
        },
        products: {
          total: totalProducts,
          byCategory: productsByCategory,
        },
        categories: totalCategories,
        enquiries: {
          total: totalEnquiries,
          pending: pendingEnquiries,
          responded: respondedEnquiries,
          closed: closedEnquiries,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Users fetched successfully.',
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

exports.toggleUserActive = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Admins cannot deactivate their own account.',
        data: null,
      });
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Admins cannot delete their own account.',
        data: null,
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    if (user.role === 'artisan') {
      await ArtisanProfile.deleteOne({ user: user._id });
      await Product.deleteMany({ artisan: user._id });
      await Enquiry.deleteMany({ artisan: user._id });
    } else if (user.role === 'customer') {
      await Enquiry.deleteMany({ customer: user._id });
    }

    await user.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'User and related records deleted successfully.',
      data: { id: user._id },
    });
  } catch (error) {
    next(error);
  }
};