const mongoose = require('mongoose');
const User = require('../models/User');
const ArtisanProfile = require('../models/ArtisanProfile');
const Product = require('../models/Product');

exports.getAllArtisans = async (req, res, next) => {
  try {
    const activeArtisans = await User.find({ role: 'artisan', isActive: true }).select('-password');
    const artisanIds = activeArtisans.map((a) => a._id);

    const profiles = await ArtisanProfile.find({ user: { $in: artisanIds } }).populate(
      'user',
      'name email phone isActive createdAt'
    );

    const productCounts = await Product.aggregate([
      { $match: { artisan: { $in: artisanIds } } },
      { $group: { _id: '$artisan', count: { $sum: 1 } } },
    ]);

    const countMap = {};
    productCounts.forEach((p) => {
      countMap[p._id.toString()] = p.count;
    });

    const data = profiles.map((prof) => ({
      ...prof.toObject(),
      productCount: countMap[prof.user._id.toString()] || 0,
    }));

    return res.status(200).json({
      success: true,
      message: 'Artisans fetched successfully.',
      data,
    });
  } catch (error) {
    next(error);
  }
};

exports.getArtisanById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid artisan ID.',
        data: null,
      });
    }

    let profile = await ArtisanProfile.findOne({ user: id }).populate(
      'user',
      'name email phone isActive createdAt'
    );

    if (!profile) {
      profile = await ArtisanProfile.findById(id).populate(
        'user',
        'name email phone isActive createdAt'
      );
    }

    if (!profile || !profile.user || !profile.user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Artisan profile not found.',
        data: null,
      });
    }

    const products = await Product.find({ artisan: profile.user._id })
      .populate('category', 'name icon')
      .populate('artisan', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Artisan profile fetched successfully.',
      data: {
        profile,
        products,
      },
    });
  } catch (error) {
    next(error);
  }
};

const parseSocialLinks = (body) => {
  if (body.socialLinks && typeof body.socialLinks === 'string') {
    try {
      return JSON.parse(body.socialLinks);
    } catch {
      return {};
    }
  }
  if (body.socialLinks && typeof body.socialLinks === 'object') {
    return body.socialLinks;
  }
  return {
    instagram: body.instagram || '',
    facebook: body.facebook || '',
    website: body.website || '',
  };
};

exports.createProfile = async (req, res, next) => {
  try {
    const existing = await ArtisanProfile.findOne({ user: req.user._id });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Artisan profile already exists. Use PUT /api/artisans/profile to update.',
        data: null,
      });
    }

    const profileData = {
      user: req.user._id,
      craftSpecialty: req.body.craftSpecialty,
      bio: req.body.bio,
      location: req.body.location,
      experienceYears: Number(req.body.experienceYears) || 0,
      socialLinks: parseSocialLinks(req.body),
    };

    if (req.file) {
      profileData.profilePhoto = `/uploads/${req.file.filename}`;
    } else if (req.body.profilePhoto) {
      profileData.profilePhoto = req.body.profilePhoto;
    }

    const profile = await ArtisanProfile.create(profileData);
    await profile.populate('user', 'name email phone');

    return res.status(201).json({
      success: true,
      message: 'Artisan profile created successfully.',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const updateData = {
      craftSpecialty: req.body.craftSpecialty,
      bio: req.body.bio,
      location: req.body.location,
      experienceYears: Number(req.body.experienceYears) || 0,
      socialLinks: parseSocialLinks(req.body),
    };

    if (req.file) {
      updateData.profilePhoto = `/uploads/${req.file.filename}`;
    }

    let profile = await ArtisanProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: updateData },
      { new: true, runValidators: true, upsert: true }
    ).populate('user', 'name email phone');

    return res.status(200).json({
      success: true,
      message: 'Artisan profile updated successfully.',
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};