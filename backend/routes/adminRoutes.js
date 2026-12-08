const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const { mongoIdParamValidator } = require('../validators/validators');

router.use(protect, authorize('admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.put(
  '/users/:id/toggle-active',
  mongoIdParamValidator('id'),
  handleValidation,
  adminController.toggleUserActive
);
router.delete(
  '/users/:id',
  mongoIdParamValidator('id'),
  handleValidation,
  adminController.deleteUser
);

module.exports = router;