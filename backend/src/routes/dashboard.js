const express = require('express');
const router = express.Router();
const { getClientDashboard, getVendorDashboard, getAdminDashboard } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { adminOnly, vendorOnly, clientOrAdmin } = require('../middleware/roleCheck');

router.use(protect);
router.get('/client', clientOrAdmin, getClientDashboard);
router.get('/vendor', getVendorDashboard);
router.get('/admin', adminOnly, getAdminDashboard);

module.exports = router;
