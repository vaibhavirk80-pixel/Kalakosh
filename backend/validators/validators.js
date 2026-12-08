const { body, param } = require('express-validator');

const registerValidator = [
  body('name')
    .trim()
    .escape()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters.'),
  body('email')
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage('Please provide a valid email address.'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long.')
    .matches(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/)
    .withMessage('Password must contain at least one letter and one number.'),
  body('role')
    .optional()
    .trim()
    .isIn(['artisan', 'customer'])
    .withMessage('Role must be either artisan or customer (admin cannot self-register).'),
  body('phone')
    .optional()
    .trim()
    .escape()
    .isLength({ max: 20 })
    .withMessage('Phone number must be at most 20 characters.'),
];

const loginValidator = [
  body('email').trim().normalizeEmail().isEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

const artisanProfileValidator = [
  body('craftSpecialty')
    .trim()
    .escape()
    .isLength({ min: 2, max: 100 })
    .withMessage('Craft specialty must be between 2 and 100 characters.'),
  body('bio')
    .trim()
    .escape()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Bio must be between 10 and 1000 characters.'),
  body('location')
    .trim()
    .escape()
    .isLength({ min: 2, max: 120 })
    .withMessage('Location must be between 2 and 120 characters.'),
  body('experienceYears')
    .optional()
    .isInt({ min: 0, max: 80 })
    .withMessage('Experience years must be a number between 0 and 80.'),
  body('instagram').optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
  body('facebook').optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
  body('website').optional({ checkFalsy: true }).trim().isLength({ max: 200 }),
];

const categoryValidator = [
  body('name')
    .trim()
    .escape()
    .isLength({ min: 2, max: 60 })
    .withMessage('Category name must be between 2 and 60 characters.'),
  body('description')
    .optional()
    .trim()
    .escape()
    .isLength({ max: 300 })
    .withMessage('Description must be at most 300 characters.'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Icon must be at most 20 characters.'),
];

const productValidator = [
  body('name')
    .trim()
    .escape()
    .notEmpty()
    .withMessage('Product name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters.'),
  body('description')
    .trim()
    .escape()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters.'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a valid number greater than or equal to 0.'),
  body('category')
    .trim()
    .isMongoId()
    .withMessage('Category must be a valid MongoDB ID.'),
  body('availability')
    .optional()
    .trim()
    .isIn(['in_stock', 'made_to_order', 'out_of_stock'])
    .withMessage('Availability must be in_stock, made_to_order, or out_of_stock.'),
  body('stockQuantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer.'),
  body('materials')
    .optional()
    .trim()
    .escape()
    .isLength({ max: 200 })
    .withMessage('Materials must be at most 200 characters.'),
];

const productUpdateValidator = [
  param('id').isMongoId().withMessage('Invalid product ID.'),
  body('name')
    .optional()
    .trim()
    .escape()
    .notEmpty()
    .withMessage('Product name cannot be empty.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Product name must be between 2 and 120 characters.'),
  body('description')
    .optional()
    .trim()
    .escape()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters.'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a valid number greater than or equal to 0.'),
  body('category')
    .optional()
    .trim()
    .isMongoId()
    .withMessage('Category must be a valid MongoDB ID.'),
  body('availability')
    .optional()
    .trim()
    .isIn(['in_stock', 'made_to_order', 'out_of_stock'])
    .withMessage('Availability must be in_stock, made_to_order, or out_of_stock.'),
  body('stockQuantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer.'),
  body('materials')
    .optional()
    .trim()
    .escape()
    .isLength({ max: 200 })
    .withMessage('Materials must be at most 200 characters.'),
];

const enquiryValidator = [
  body('product')
    .trim()
    .isMongoId()
    .withMessage('Product must be a valid MongoDB ID.'),
  body('message')
    .trim()
    .escape()
    .isLength({ min: 10, max: 500 })
    .withMessage('Message must be between 10 and 500 characters.'),
];

const respondEnquiryValidator = [
  param('id').isMongoId().withMessage('Invalid enquiry ID.'),
  body('response')
    .trim()
    .escape()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Response must be between 5 and 1000 characters.'),
];

const mongoIdParamValidator = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName} parameter.`),
];

module.exports = {
  registerValidator,
  loginValidator,
  artisanProfileValidator,
  categoryValidator,
  productValidator,
  productUpdateValidator,
  enquiryValidator,
  respondEnquiryValidator,
  mongoIdParamValidator,
};