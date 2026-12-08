const express = require('express');
const router = express.Router();
const enquiryController = require('../controllers/enquiryController');
const Enquiry = require('../models/Enquiry');
const { protect, authorize, isOwner } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const {
  enquiryValidator,
  respondEnquiryValidator,
  mongoIdParamValidator,
} = require('../validators/validators');

router.get('/', protect, authorize('admin'), enquiryController.getAllEnquiries);
router.post(
  '/',
  protect,
  authorize('customer'),
  enquiryValidator,
  handleValidation,
  enquiryController.createEnquiry
);
router.get('/my', protect, authorize('customer'), enquiryController.getMyEnquiries);
router.get('/received', protect, authorize('artisan'), enquiryController.getReceivedEnquiries);

router.put(
  '/:id/respond',
  protect,
  authorize('artisan'),
  respondEnquiryValidator,
  handleValidation,
  isOwner(Enquiry, 'artisan', 'id', false),
  enquiryController.respondToEnquiry
);

router.put(
  '/:id/close',
  protect,
  authorize('admin'),
  mongoIdParamValidator('id'),
  handleValidation,
  enquiryController.closeEnquiry
);

router.delete(
  '/:id',
  protect,
  authorize('admin'),
  mongoIdParamValidator('id'),
  handleValidation,
  enquiryController.deleteEnquiry
);

module.exports = router;