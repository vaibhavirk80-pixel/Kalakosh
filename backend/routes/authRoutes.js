const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const handleValidation = require('../middleware/validate');
const { registerValidator, loginValidator } = require('../validators/validators');

router.post('/register', registerValidator, handleValidation, authController.register);
router.post('/login', loginValidator, handleValidation, authController.login);
router.get('/me', protect, authController.getMe);

module.exports = router;