const express = require('express');
const router = express.Router();

const authRoutes = require('./authRoutes');
const artisanRoutes = require('./artisanRoutes');
const categoryRoutes = require('./categoryRoutes');
const productRoutes = require('./productRoutes');
const enquiryRoutes = require('./enquiryRoutes');
const adminRoutes = require('./adminRoutes');

router.use('/auth', authRoutes);
router.use('/artisans', artisanRoutes);
router.use('/categories', categoryRoutes);
router.use('/products', productRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/admin', adminRoutes);

module.exports = router;