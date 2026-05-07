const bcrypt = require('bcrypt');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const jwt = require('jsonwebtoken');
const RefreshToken = require('../../models/refreshToken.model');
const User = require('../../models/user.model');
const transporter = require('../../utils/mailer');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Vui lòng nhập đủ email và mật khẩu!" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: "Email hoặc mật khẩu không đúng!" });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: "Tài khoản của bạn đã bị khoá. Vui lòng liên hệ quản trị viên." });
    }

    if (!user.isVerified && user.role !== 'admin') {
      return res.status(403).json({ success: false, message: "Tài khoản chưa được xác nhận. Vui lòng kiểm tra email!" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Email hoặc mật khẩu không đúng!" });
    }

    const accessToken = jwt.sign(
      { id: user._id, role: user.role },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: '15m' }
    );

    const refreshToken = jwt.sign(
      { id: user._id },
      process.env.REFRESH_TOKEN_SECRET,
      { expiresIn: '30d' }
    );

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);

    await RefreshToken.create({
      user: user._id,
      token: refreshToken,
      expiresAt: expiresAt
    });

    const userToReturn = {
      _id: user._id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      status: user.status,
      role: user.role,
      isActive: user.isActive
    };

    res.json({ 
      success: true, 
      message: "Đăng nhập thành công!", 
      user: userToReturn,
      accessToken,
      refreshToken
    });
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    res.status(500).json({ success: false, message: "Lỗi server!" });
  }
};

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
          return res.status(400).json({ success: false, message: "Vui lòng nhập đủ thông tin!" });
        }

        const existingEmail = await User.findOne({ email: email });
        if (existingEmail) {
          return res.status(400).json({ success: false, message: "Email này đã được sử dụng!" });
        }

        const existingUsername = await User.findOne({ username: username });
        if (existingUsername) {
          return res.status(400).json({ success: false, message: "Tên người dùng này đã tồn tại!" });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        const verificationToken = crypto.randomBytes(32).toString('hex');

        const newUser = new User({
          username,
          email,
          password: hashedPassword,
          role: 'user',
          isActive: true,
          isVerified: false,
          verificationToken: verificationToken
        });

        await newUser.save();

        const url = `http://localhost:5000/api/v1/auth/verify/${verificationToken}`;

        const emailHTML = `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5; padding: 40px 20px; text-align: center;">
            <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; padding: 40px 30px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">

              <h1 style="color: #6B46C1; margin-top: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.5px;">Chat App</h1>

              <h2 style="color: #1f2937; font-size: 20px; margin-bottom: 20px;">Chào mừng ${username}!</h2>

              <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
                Cảm ơn bạn đã tham gia cộng đồng của chúng tôi. Để bắt đầu trò chuyện, vui lòng xác nhận địa chỉ email của bạn bằng cách nhấn vào nút bên dưới:
              </p>

              <a href="${url}" style="display: inline-block; background: linear-gradient(135deg, #6B46C1 0%, #0066FF 100%); color: #ffffff; font-size: 16px; font-weight: 600; text-decoration: none; padding: 14px 36px; border-radius: 12px; box-shadow: 0 4px 12px rgba(107, 70, 193, 0.3);">
                Xác Nhận Tài Khoản
              </a>

              <p style="color: #9ca3af; font-size: 14px; margin-top: 30px;">
                <em>Liên kết này sẽ hết hạn sau 24 giờ.</em>
              </p>

              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />

              <p style="color: #9ca3af; font-size: 12px; line-height: 1.5; margin: 0;">
                Nếu bạn không tạo tài khoản này, vui lòng bỏ qua email này. Tài khoản của bạn sẽ không được kích hoạt cho đến khi bạn xác nhận.
              </p>
            </div>
          </div>
        `;

        await transporter.sendMail({
          from: `"Chat App Team" <${process.env.EMAIL_USER}>`,
          to: email,
          subject: "Xác nhận tài khoản Chat App của bạn",
          html: emailHTML
        });

        return res.json({
          success: true,
          message: "Đăng ký thành công! Vui lòng kiểm tra email để xác nhận tài khoản."
        });

      } catch (error) {
        console.error("Lỗi API Register:", error);
        res.status(500).json({ success: false, message: "Lỗi máy chủ nội bộ!" });
      }
};

const forgotPassword = async (req, res) => {
      try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "Email này chưa được đăng ký trong hệ thống." });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save();

    const resetUrl = `http://localhost:8080/reset-password/${resetToken}`;

    const emailHTML = `
      <div style="font-family: 'Segoe UI', sans-serif; background-color: #f4f4f5; padding: 40px 20px; text-align: center;">
        <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; padding: 40px 30px; border-radius: 16px;">
          <h2 style="color: #1f2937; font-size: 20px; margin-bottom: 20px;">Yêu cầu đặt lại mật khẩu</h2>
          <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
            Chào <b>${user.username}</b>,<br/>
            Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn. Vui lòng bấm vào nút bên dưới để tạo mật khẩu mới:
          </p>
          <a href="${resetUrl}" style="display: inline-block; background: #6B46C1; color: white; padding: 14px 36px; border-radius: 12px; text-decoration: none; font-weight: bold;">
            Đặt Lại Mật Khẩu
          </a>
          <p style="color: #ef4444; font-size: 14px; margin-top: 30px;">
            <em>Liên kết này sẽ tự động hết hạn sau 15 phút.</em>
          </p>
          <p style="color: #9ca3af; font-size: 12px; margin-top: 20px;">
            Nếu bạn không yêu cầu điều này, hãy bỏ qua email này. Tài khoản của bạn vẫn an toàn.
          </p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Bảo Mật Chat App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Đặt lại mật khẩu của bạn",
      html: emailHTML
    });

    res.json({ success: true, message: "Chúng tôi đã gửi link khôi phục vào email của bạn!" });

  } catch (error) {
    console.error("Lỗi Quên Mật Khẩu:", error);
    res.status(500).json({ success: false, message: "Lỗi máy chủ nội bộ!" });
  }
};

const resetPassword = async (req, res) => {
      try {
    const { token } = req.params;
    const { newPassword } = req.body;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Liên kết này không hợp lệ hoặc đã hết hạn. Vui lòng gửi lại yêu cầu!"
      });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ success: true, message: "Đổi mật khẩu thành công! Bạn có thể đăng nhập ngay bây giờ." });

  } catch (error) {
    console.error("Lỗi Đổi Mật Khẩu:", error);
    res.status(500).json({ success: false, message: "Lỗi máy chủ nội bộ!" });
  }
};

const verifyEmail = async (req, res) => {
    try {
    const { token } = req.params;

    const user = await User.findOne({ verificationToken: token });

    if (!user) {
      return res.status(400).send(`
        <div style="font-family: sans-serif; text-align: center; margin-top: 50px;">
          <h1 style="color: #ef4444;">Xác nhận thất bại</h1>
          <p>Liên kết này không hợp lệ hoặc đã hết hạn.</p>
        </div>
      `);
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.redirect('http://localhost:8080/?verified=true');

  } catch (error) {
    console.error("Lỗi xác nhận Email:", error);
    res.status(500).send("Lỗi máy chủ nội bộ!");
  }
}

  const refreshToken = async (req, res) => {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return res.status(403).json({ success: false, message: "Vui lòng cung cấp Refresh Token!" });
      }

      const existingToken = await RefreshToken.findOne({ 
        token: refreshToken, 
        isRevoked: false 
      });

      if (!existingToken) {
        return res.status(403).json({ success: false, message: "Refresh Token không hợp lệ!" });
      }

      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);

      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) {
          return res.status(403).json({ success: false, message: "User không tồn tại hoặc đã bị khóa!" });
      }

      const newAccessToken = jwt.sign(
        { id: user._id, role: user.role }, 
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '15m' }
      );

      res.json({ success: true, accessToken: newAccessToken });

    } catch (error) {
      console.error("Lỗi cấp lại token:", error);
      res.status(403).json({ success: false, message: "Refresh Token đã hết hạn hoặc không hợp lệ!" });
    }
  };

const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    
    if (refreshToken) {
      await RefreshToken.findOneAndUpdate(
        { token: refreshToken },
        { isRevoked: true }
      );
    }

    res.json({ success: true, message: "Đăng xuất thành công!" });
  } catch (error) {
    console.error("Lỗi đăng xuất:", error);
    res.status(500).json({ success: false, message: "Lỗi server!" });
  }
};

module.exports = {
  login,
  register,
  forgotPassword,
  resetPassword,
  verifyEmail,
  refreshToken, 
  logout        
};
