const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const ArtisanProfile = require('../models/ArtisanProfile');
const Enquiry = require('../models/Enquiry');

const parseTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
};

exports.getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      availability,
      sort = 'newest',
      page = 1,
      limit = 9,
    } = req.query;

    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { materials: regex },
        { tags: regex },
      ];
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && !isNaN(Number(minPrice))) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && !isNaN(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (availability && ['in_stock', 'made_to_order', 'out_of_stock'].includes(availability)) {
      filter.availability = availability;
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'oldest') sortObj = { createdAt: 1 };
    else if (sort === 'name_asc') sortObj = { name: 1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name icon')
        .populate('artisan', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    const artisanIds = [...new Set(products.map((p) => p.artisan?._id).filter(Boolean))];
    const profiles = await ArtisanProfile.find({ user: { $in: artisanIds } })
      .select('user profilePhoto location craftSpecialty')
      .lean();
    const profileMap = {};
    profiles.forEach((p) => {
      profileMap[p.user.toString()] = p;
    });

    const enrichedProducts = products.map((prod) => ({
      ...prod,
      artisanProfile: prod.artisan ? profileMap[prod.artisan._id.toString()] || null : null,
    }));

    return res.status(200).json({
      success: true,
      message: 'Products fetched successfully.',
      data: {
        products: enrichedProducts,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
        data: null,
      });
    }

    const product = await Product.findById(req.params.id)
      .populate('category', 'name icon description')
      .populate('artisan', 'name email phone');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
        data: null,
      });
    }

    const artisanProfile = await ArtisanProfile.findOne({ user: product.artisan._id });

    return res.status(200).json({
      success: true,
      message: 'Product fetched successfully.',
      data: {
        ...product.toObject(),
        artisanProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ artisan: req.user._id })
      .populate('category', 'name icon')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Your products fetched successfully.',
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const categoryExists = await Category.findById(req.body.category);
    if (!categoryExists) {
      return res.status(404).json({
        success: false,
        message: 'Selected category does not exist.',
        data: null,
      });
    }

    const uploadedImages = (req.files || []).map((f) => `/uploads/${f.filename}`);
    const bodyImages = req.body.imageUrls
      ? String(req.body.imageUrls)
          .split(',')
          .map((u) => u.trim())
          .filter(Boolean)
      : [];

    const product = await Product.create({
      artisan: req.user._id,
      category: req.body.category,
      name: req.body.name,
      description: req.body.description,
      price: Number(req.body.price),
      images: [...uploadedImages, ...bodyImages],
      availability: req.body.availability || 'in_stock',
      stockQuantity: Number(req.body.stockQuantity) || 0,
      materials: req.body.materials || '',
      tags: parseTags(req.body.tags),
    });

    await product.populate('category', 'name icon');

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const product = req.resource;

    if (req.body.category) {
      const cat = await Category.findById(req.body.category);
      if (!cat) {
        return res.status(404).json({
          success: false,
          message: 'Selected category does not exist.',
          data: null,
        });
      }
      product.category = req.body.category;
    }

    if (req.body.name !== undefined) product.name = req.body.name;
    if (req.body.description !== undefined) product.description = req.body.description;
    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.availability !== undefined) product.availability = req.body.availability;
    if (req.body.stockQuantity !== undefined) product.stockQuantity = Number(req.body.stockQuantity);
    if (req.body.materials !== undefined) product.materials = req.body.materials;
    if (req.body.tags !== undefined) product.tags = parseTags(req.body.tags);

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((f) => `/uploads/${f.filename}`);
      if (req.body.replaceImages === 'true') {
        product.images = newImages;
      } else {
        product.images = [...product.images, ...newImages];
      }
    }

    await product.save();
    await product.populate('category', 'name icon');

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const product = req.resource;
    await Enquiry.deleteMany({ product: product._id });
    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Product and associated enquiries deleted successfully.',
      data: { id: product._id },
    });
  } catch (error) {
    next(error);
  }
};

exports.getProductEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ product: req.params.productId })
      .populate('customer', 'name email phone')
      .populate('product', 'name price images')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Product enquiries fetched successfully.',
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};