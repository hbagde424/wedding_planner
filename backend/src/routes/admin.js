const express = require('express');
const router = express.Router();
const { getAllUsers, updateUserRole, suspendUser, restoreUser, getPendingVendors, approveVendor, rejectVendor, updateCommission, sendBroadcast } = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roleCheck');
const { paginate } = require('../middleware/pagination');

router.use(protect, adminOnly);
router.get('/users', paginate, getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/suspend', suspendUser);
router.put('/users/:id/restore', restoreUser);
router.get('/vendors/pending', paginate, getPendingVendors);
router.put('/vendors/:id/approve', approveVendor);
router.put('/vendors/:id/reject', rejectVendor);
router.put('/commission', updateCommission);
router.post('/broadcast', sendBroadcast);

module.exports = router;
