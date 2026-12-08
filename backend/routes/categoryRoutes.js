const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const { categoryValidator, mongoIdParamValidator } = require('../validators/validators');

router.get('/', categoryController.getAllCategories);

router.post(
  '/',
  protect,
  authorize('admin'),
  categoryValidator,
  handleValidation,
  categoryController.createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  mongoIdParamValidator('id'),
  categoryValidator,
  handleValidation,
  categoryController.updateCategory
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  mongoIdParamValidator('id'),
  handleValidation,
  categoryController.deleteCategory
);

module.exports = router;