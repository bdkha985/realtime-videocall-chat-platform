const User = require('../../models/user.model');
const Conversation = require('../../models/conversation.model');
const Message = require('../../models/message.model');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers, lockedUsers, adminCount,
      totalConversations, totalMessages,
      onlineUsers, newUsersToday
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: { $ne: 'admin' }, isActive: false }),
      User.countDocuments({ role: 'admin' }),
      Conversation.countDocuments(),
      Message.countDocuments(),
      User.countDocuments({ status: 'online' }),
      User.countDocuments({
        role: { $ne: 'admin' },
        createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }),
    ]);

    const activeUsers = totalUsers - lockedUsers;

    res.json({
      success: true,
      stats: {
        totalUsers, activeUsers, lockedUsers, adminCount,
        totalConversations, totalMessages, onlineUsers, newUsersToday
      }
    });
  } catch (error) {
    console.error('Lỗi lấy thống kê:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { q = '', page = 1, limit = 10, role = '' } = req.query;
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (q) {
      filter.$or = [
        { username: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ];
    }
    if (role) filter.role = role;

    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password -verificationToken -resetPasswordToken -resetPasswordExpire')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter)
    ]);

    res.json({
      success: true,
      users,
      pagination: {
        total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.error('Lỗi lấy danh sách users:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

const getUserDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });

    const user = await User.findById(id)
      .select('-password -verificationToken -resetPasswordToken -resetPasswordExpire')
      .populate('friends', 'username email avatar status')
      .populate('friendRequests', 'username email avatar status');

    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    const [msgCount, convCount] = await Promise.all([
      Message.countDocuments({ sender: id }),
      Conversation.countDocuments({ participants: id })
    ]);

    res.json({ success: true, user, stats: { msgCount, convCount } });
  } catch (error) {
    console.error('Lỗi lấy chi tiết user:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentAdminId = req.userId; 
    const { username, email, role, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });

    if (id === currentAdminId && (role === 'user' || isActive === false)) {
        return res.status(403).json({ success: false, message: 'Bạn không thể tự tước quyền quản trị hoặc tự khóa tài khoản của chính mình!' });
    }

    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (email !== undefined) updateData.email = email;
    if (role !== undefined) updateData.role = role;
    if (isActive !== undefined) updateData.isActive = isActive;

    const updatedUser = await User.findByIdAndUpdate(
      id, { $set: updateData }, { new: true }
    ).select('-password -verificationToken -resetPasswordToken -resetPasswordExpire');

    if (!updatedUser) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    res.json({ success: true, message: 'Cập nhật thành công!', user: updatedUser });
  } catch (error) {
    console.error('Lỗi cập nhật user:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

const toggleUserActive = async (req, res) => {
  try {
    const { id } = req.params;
    const currentAdminId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });
    
    if (id === currentAdminId) {
        return res.status(403).json({ success: false, message: 'Bạn không thể tự khóa tài khoản của chính mình!' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Không thể khoá tài khoản admin khác!' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: user.isActive ? 'Đã mở khoá tài khoản!' : 'Đã khoá tài khoản!',
      isActive: user.isActive
    });
  } catch (error) {
    console.error('Lỗi toggle active:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const currentAdminId = req.userId;

    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });

    if (id === currentAdminId) {
        return res.status(403).json({ success: false, message: 'Bạn không thể tự xóa tài khoản của chính mình!' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Không thể xoá tài khoản admin khác!' });
    }

    await User.findByIdAndDelete(id);
    res.json({ success: true, message: 'Đã xoá người dùng thành công!' });
  } catch (error) {
    console.error('Lỗi xoá user:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

const resetUserPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 4) return res.status(400).json({ success: false, message: 'Mật khẩu phải có ít nhất 4 ký tự!' });
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: 'ID không hợp lệ' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    const user = await User.findByIdAndUpdate(id, { $set: { password: hashedPassword } });

    if (!user) return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });

    res.json({ success: true, message: 'Đặt lại mật khẩu thành công!' });
  } catch (error) {
    console.error('Lỗi reset password:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
};

module.exports = {
  getDashboardStats, getAllUsers, getUserDetail, updateUser, toggleUserActive, deleteUser, resetUserPassword
};