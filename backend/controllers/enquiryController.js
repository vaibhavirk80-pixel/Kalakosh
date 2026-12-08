const Enquiry = require('../models/Enquiry');
const Product = require('../models/Product');

exports.createEnquiry = async (req, res, next) => {
  try {
    const { product: productId, message } = req.body;
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
        data: null,
      });
    }

    const enquiry = await Enquiry.create({
      product: product._id,
      customer: req.user._id,
      artisan: product.artisan,
      message,
    });

    await enquiry.populate([
      { path: 'product', select: 'name price images' },
      { path: 'artisan', select: 'name email' },
    ]);

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

exports.getMyEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ customer: req.user._id })
      .populate('product', 'name price images availability')
      .populate('artisan', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Customer enquiries fetched successfully.',
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

exports.getReceivedEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ artisan: req.user._id })
      .populate('product', 'name price images')
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Received enquiries fetched successfully.',
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find()
      .populate('product', 'name price')
      .populate('customer', 'name email')
      .populate('artisan', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'All enquiries fetched successfully.',
      data: enquiries,
    });
  } catch (error) {
    next(error);
  }
};

exports.respondToEnquiry = async (req, res, next) => {
  try {
    const enquiry = req.resource;
    if (enquiry.status === 'closed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot respond to a closed enquiry.',
        data: null,
      });
    }

    enquiry.response = req.body.response;
    enquiry.status = 'responded';
    enquiry.respondedAt = new Date();
    await enquiry.save();

    await enquiry.populate([
      { path: 'product', select: 'name price' },
      { path: 'customer', select: 'name email' },
    ]);

    return res.status(200).json({
      success: true,
      message: 'Response sent successfully.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

exports.closeEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status: 'closed' },
      { new: true }
    );

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry closed successfully.',
      data: enquiry,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: 'Enquiry not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Enquiry deleted successfully.',
      data: { id: enquiry._id },
    });
  } catch (error) {
    next(error);
  }
};