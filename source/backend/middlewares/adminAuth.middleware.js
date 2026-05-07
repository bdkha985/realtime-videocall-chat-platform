const User = require('../models/user.model');

const requireAdmin = async (req, res, next) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Chưa xác thực. Vui lòng đăng nhập.' });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Người dùng không tồn tại.' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền truy cập tính năng này.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Tài khoản của bạn đã bị khoá.' });
    }

    req.adminUser = user;
    next();
  } catch (error) {
    console.error('Lỗi xác thực admin:', error);
    res.status(500).json({ success: false, message: 'Lỗi server.' });
  }
};

module.exports = { requireAdmin };
