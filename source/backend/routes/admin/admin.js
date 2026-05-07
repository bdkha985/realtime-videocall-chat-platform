const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/admin/admin.dashboard.controller');

const authMiddleware = require('../../middlewares/auth.middleware');
const { requireAdmin } = require('../../middlewares/adminAuth.middleware');


router.use(authMiddleware, requireAdmin);

router.get('/stats', adminController.getDashboardStats);
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserDetail);
router.put('/users/:id', adminController.updateUser);
router.patch('/users/:id/toggle-active', adminController.toggleUserActive);
router.delete('/users/:id', adminController.deleteUser);
router.patch('/users/:id/reset-password', adminController.resetUserPassword);

module.exports = router;