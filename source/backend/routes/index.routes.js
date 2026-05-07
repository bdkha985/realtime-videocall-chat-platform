const express = require('express');
const router = express.Router();

const authRoutes = require('./auth/auth.route');
const userRoutes = require('./user/user.route');
const messageRoutes = require('./message/messages.route');
const groupRoutes = require('./group/group.route');
const adminRoutes = require('./admin/admin');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/messages', messageRoutes);
router.use('/groups', groupRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
