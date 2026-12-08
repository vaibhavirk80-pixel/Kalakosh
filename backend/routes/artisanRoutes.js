const express = require('express');
const router = express.Router();
const artisanController = require('../controllers/artisanController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const handleValidation = require('../middleware/validate');
const { artisanProfileValidator } = require('../validators/validators');

router.get('/', artisanController.getAllArtisans);
router.get('/:id', artisanController.getArtisanById);

router.post(
  '/profile',
  protect,
  authorize('artisan'),
  upload.single('profilePhoto'),
  artisanProfileValidator,
  handleValidation,
  artisanController.createProfile
);

router.put(
  '/profile',
  protect,
  authorize('artisan'),
  upload.single('profilePhoto'),
  artisanProfileValidator,
  handleValidation,
  artisanController.updateProfile
);

module.exports = router;