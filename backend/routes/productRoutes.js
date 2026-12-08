const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const Product = require('../models/Product');
const { protect, authorize, isOwner } = require('../middleware/auth');
const upload = require('../middleware/upload');
const handleValidation = require('../middleware/validate');
const {
  productValidator,
  productUpdateValidator,
  mongoIdParamValidator,
} = require('../validators/validators');

router.get('/', productController.getProducts);
router.get('/mine', protect, authorize('artisan'), productController.getMyProducts);

// Nested route: GET /api/products/:productId/enquiries (owner artisan or admin)
router.get(
  '/:productId/enquiries',
  protect,
  authorize('artisan', 'admin'),
  mongoIdParamValidator('productId'),
  handleValidation,
  isOwner(Product, 'artisan', 'productId', true),
  productController.getProductEnquiries
);

router.get('/:id', productController.getProductById);

router.post(
  '/',
  protect,
  authorize('artisan'),
  upload.array('images', 5),
  productValidator,
  handleValidation,
  productController.createProduct
);

router.put(
  '/:id',
  protect,
  authorize('artisan', 'admin'),
  upload.array('images', 5),
  productUpdateValidator,
  handleValidation,
  isOwner(Product, 'artisan', 'id', true),
  productController.updateProduct
);

router.delete(
  '/:id',
  protect,
  authorize('artisan', 'admin'),
  mongoIdParamValidator('id'),
  handleValidation,
  isOwner(Product, 'artisan', 'id', true),
  productController.deleteProduct
);

module.exports = router;