const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "Bạn chưa đăng nhập! (Thiếu Token)" 
      });
    }

    jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({
          success: false,
          message: "Token đã hết hạn hoặc không hợp lệ!"
        });
      }

      req.userId = decoded.id;
      req.userRole = decoded.role;

      next();
    });

  } catch (error) {
    console.error("Lỗi Middleware Auth:", error);
    res.status(500).json({ success: false, message: "Lỗi máy chủ nội bộ!" });
  }
};

module.exports = authMiddleware;