const Conversation = require('../../models/conversation.model');
const User = require('../../models/user.model');
const Message = require('../../models/message.model');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const redisClient = require('../../config/redis');

const getUserGroups = async (req, res) => {
  try {
    const userId = req.userId;
    const groups = await Conversation.find({
      participants: userId,
      type: 'group'
    }).sort({ updatedAt: -1 });
    res.json({ success: true, groups });
  } catch (error) {
    console.error("Lỗi lấy danh sách nhóm:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const createGroup = async (req, res) => {
  try {
    const { name, members } = req.body;
    const userId = req.userId;

    if (!name || !members || members.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Tên nhóm không được để trống và phải có ít nhất 2 thành viên!"
      });
    }

    if (!members.includes(userId)) {
      members.push(userId);
    }

    const newGroup = new Conversation({
      type: 'group',
      name: name,
      participants: members,
      admin: userId
    });
    await newGroup.save();
    
    const populatedGroup = await Conversation.findById(newGroup._id)
      .populate('participants', 'username email avatar status');
    res.status(201).json({ success: true, group: populatedGroup });
  } catch (error) {
    console.error("Lỗi tạo nhóm:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const getPrivateChats = async (req, res) => {
  try {
    const userId = req.userId;
    
    const cacheKey = `private_chats:${userId}`;
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
      return res.json({ success: true, conversations: JSON.parse(cachedData) });
    }
    
    const userObjectId = new mongoose.Types.ObjectId(userId);
    const me = await User.findById(userObjectId).select('friends blockedUsers');
    
    const conversations = await Conversation.find({
      participants: userObjectId,
      type: 'private'
    })
    .populate('participants', 'username avatar status blockedUsers')
    .populate('lastMessage', 'content messageType createdAt')
    .sort({ updatedAt: -1 });

    const formattedChats = conversations.map(conv => {
      if (!conv.participants || conv.participants.length === 0) return null;
      const friend = conv.participants.find(p => p._id && p._id.toString() !== userId);
      if (!friend) return null;

      let lastMsgText = "Chưa có tin nhắn";
      if (conv.lastMessage) {
         if (conv.lastMessage.messageType === 'image') lastMsgText = "Đã gửi một ảnh";
         else if (conv.lastMessage.messageType === 'video') lastMsgText = "Đã gửi một video";
         else lastMsgText = conv.lastMessage.content || `[Tin nhắn ${conv.lastMessage.messageType}]`;
      }

      let relationship = 'none';
      const friendIdStr = friend._id.toString();
      const myIdStr = me._id.toString();

      if (me.friends.some(id => id.toString() === friendIdStr)) relationship = 'friend';
      if (me.blockedUsers.some(id => id.toString() === friendIdStr)) relationship = 'blocked_by_me';
      else if (friend.blockedUsers && friend.blockedUsers.some(id => id.toString() === myIdStr)) relationship = 'blocked_by_them';

      if (relationship !== 'friend') return null;

      return {
        _id: conv._id,
        friendId: friend._id,
        friendName: friend.username || "Không có tên",
        friendAvatar: friend.avatar || "",
        isOnline: friend.status === 'online',
        relationship: relationship,
        lastMessage: lastMsgText,
        timestamp: conv.lastMessage ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "",
        unreadCount: 0
      };
    }).filter(chat => chat !== null);

    await redisClient.setEx(cacheKey, 15, JSON.stringify(formattedChats));
    return res.json({ success: true, conversations: formattedChats });
  } catch (error) {
    console.error("LỖI KHI CHẠY API PRIVATE:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const userId = req.userId;

    if (!q) return res.json({ success: true, users: [] });
    const currentUser = await User.findById(userId);
    const matchUsers = await User.find({
      username: { $regex: q, $options: 'i' },
      _id: { $ne: userId }
    }).select('_id username email avatar status friends friendRequests');

    const users = matchUsers.map(u => {
      let relationship = 'none';
      if (u.friends?.includes(userId)) relationship = 'friend';
      else if (u.friendRequests?.includes(userId)) relationship = 'sent';
      else if (currentUser.friendRequests?.includes(u._id)) relationship = 'received';
      return {
        _id: u._id, username: u.username, email: u.email, avatar: u.avatar,
        status: u.status, relationship
      };
    });
    res.json({ success: true, users });
  } catch (error) {
    console.error("Lỗi tìm kiếm user:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const getFriends = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId).populate('friends', '-password');
    if (!user) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng!" });
    res.json({ success: true, friends: user.friends });
  } catch (error) {
    console.error("Lỗi lấy danh sách bạn bè:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ success: false, message: "ID không hợp lệ" });
    const user = await User.findById(id)
      .select('-password')
      .populate('blockedUsers', '_id username avatar email status');
    if (!user) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng" });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { username, email, avatar, status } = req.body;

    if (username) {
      const existing = await User.findOne({ username: username.trim(), _id: { $ne: userId } });
      if (existing) return res.status(400).json({ success: false, message: "Tên người dùng đã tồn tại!" });
    }

    const updateFields = {};
    if (username !== undefined) updateFields.username = username.trim();
    if (email !== undefined) updateFields.email = email.trim().toLowerCase();
    if (avatar !== undefined) updateFields.avatar = avatar;
    if (status !== undefined) updateFields.status = status;

    const updatedUser = await User.findByIdAndUpdate(userId, { $set: updateFields }, { new: true }).select('-password');
    res.json({ success: true, user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const changePassword = async (req, res) => {
  try {
    const userId = req.userId;
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "Không tìm thấy người dùng!" });
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Mật khẩu cũ không chính xác!" });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const sendFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const { targetId } = req.body;
    await User.findByIdAndUpdate(targetId, { $addToSet: { friendRequests: userId } });
    res.json({ success: true, message: "Đã gửi yêu cầu kết bạn!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const acceptFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const { senderId } = req.body;
    
    await User.findByIdAndUpdate(userId, { $pull: { friendRequests: senderId }, $addToSet: { friends: senderId } });
    await User.findByIdAndUpdate(senderId, { $addToSet: { friends: userId } });
    
    let conv = await Conversation.findOne({ type: 'private', participants: { $all: [userId, senderId] } });
    if (!conv) {
      conv = new Conversation({ type: 'private', participants: [userId, senderId] });
      await conv.save();
    }
    
    await redisClient.del(`private_chats:${userId}`);
    await redisClient.del(`private_chats:${senderId}`);
    res.json({ success: true, message: "Kết bạn thành công!" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const rejectFriendRequest = async (req, res) => {
  try {
    const userId = req.userId;
    const { senderId } = req.body;
    await User.findByIdAndUpdate(userId, { $pull: { friendRequests: senderId } });
    res.json({ success: true, message: "Đã từ chối lời mời." });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const getFriendRequests = async (req, res) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId).populate('friendRequests', '_id username email avatar status');
    res.json({ success: true, requests: user?.friendRequests || [] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const unfriendUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { targetId } = req.body;
    await User.findByIdAndUpdate(userId, { $pull: { friends: targetId } });
    await User.findByIdAndUpdate(targetId, { $pull: { friends: userId } });
    await redisClient.del(`private_chats:${userId}`);
    await redisClient.del(`private_chats:${targetId}`);
    res.json({ success: true, message: "Đã hủy kết bạn" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const blockUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { targetId } = req.body;
    await User.findByIdAndUpdate(userId, { $pull: { friends: targetId }, $addToSet: { blockedUsers: targetId } });
    await User.findByIdAndUpdate(targetId, { $pull: { friends: userId } });
    await redisClient.del(`private_chats:${userId}`);
    await redisClient.del(`private_chats:${targetId}`);
    res.json({ success: true, message: "Đã chặn người dùng" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const unblockUser = async (req, res) => {
  try {
    const userId = req.userId;
    const { targetId } = req.body;
    await User.findByIdAndUpdate(userId, { $pull: { blockedUsers: targetId } });
    res.json({ success: true, message: "Đã bỏ chặn người dùng" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = {
  getUserGroups, createGroup, getPrivateChats, searchUsers, getFriends,
  sendFriendRequest, acceptFriendRequest, rejectFriendRequest, getFriendRequests,
  unfriendUser, blockUser, unblockUser, getUserById, updateUser, changePassword,
};