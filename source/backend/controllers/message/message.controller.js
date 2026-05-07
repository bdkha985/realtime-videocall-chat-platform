const Message = require('../../models/message.model');
const Conversation = require('../../models/conversation.model');
const { sendToQueue } = require('../../config/rabbitmq');
const mongoose = require('mongoose');

const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({ conversationId })
      .populate('sender', 'username avatar')
      .populate('seenBy', 'username avatar')
      .sort({ createdAt: 1 });

    return res.json({ success: true, messages });
  } catch (error) {
    console.error("Lỗi lấy tin nhắn:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { conversationId, content, messageType, mediaUrl } = req.body; 
    const currentUserId = req.userId;
    
    if (content && content.length > 2000) {
      return res.status(400).json({ success: false, message: "Tin nhắn quá dài (tối đa 2000 ký tự)!" });
    }

    const newMessageData = {
      conversationId,
      sender: currentUserId,
      content,
      messageType: messageType || 'text',
      mediaUrl
    };

    const User = require('../../models/user.model');
    const senderInfo = await User.findById(currentUserId).select('username avatar');

    const tempMessage = {
      _id: new mongoose.Types.ObjectId(),
      ...newMessageData,
      createdAt: new Date().toISOString(),
      sender: {
         _id: senderInfo._id,
         username: senderInfo.username,
         avatar: senderInfo.avatar
      }
    };

    const enqueued = sendToQueue('chat_messages', newMessageData);

    if (!enqueued) {
      const dbMessage = new Message(newMessageData);
      await dbMessage.save();
      await Conversation.findByIdAndUpdate(conversationId, {
        lastMessage: dbMessage._id,
        updatedAt: Date.now()
      });
    }

    return res.status(201).json({ success: true, message: tempMessage });
  } catch (error) {
    console.error("Lỗi gửi tin nhắn:", error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Không tìm thấy file tải lên!" });
    }

    const fileUrl = `http://localhost:8080/uploads/${req.file.filename}`;

    res.status(200).json({ success: true, url: fileUrl });
  } catch (error) {
    console.error("Lỗi upload file:", error);
    res.status(500).json({ success: false, message: "Lỗi server khi upload file" });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const currentUserId = req.userId;

    await Message.updateMany(
      {
        conversationId: conversationId,
        sender: { $ne: currentUserId },
        seenBy: { $ne: currentUserId }
      },
      {
        $push: { seenBy: currentUserId }
      }
    );

    res.json({ success: true, message: "Đã đánh dấu đọc tin nhắn" });
  } catch (error) {
    console.error("Lỗi đánh dấu tin nhắn:", error);
    res.status(500).json({ success: false, message: "Lỗi Server" });
  }
};

const saveCallLog = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { status, duration } = req.body;
    const currentUserId = req.userId;

    const newCallLog = new Message({
      conversationId: conversationId,
      sender: currentUserId,
      content: "[Cuộc gọi Video]",
      messageType: 'video_call',
      callDetails: {
          status: status,
          duration: duration || 0
      }
    });

    await newCallLog.save();

    await Conversation.findByIdAndUpdate(conversationId, {
      lastMessage: newCallLog._id
    });

    const populatedLog = await Message.findById(newCallLog._id)
      .populate('sender', 'username avatar email')
      .populate('seenBy', 'username avatar');

    return res.status(201).json({ success: true, message: populatedLog });
  } catch (error) {
    console.error('Lỗi lưu Call Log:', error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

const clearConversationHistory = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const currentUserId = req.userId; 

    await Message.deleteMany({ conversationId });

    await Conversation.findByIdAndUpdate(conversationId, {
      $unset: { lastMessage: "" }
    });

    return res.json({ success: true, message: "Đã xóa toàn bộ lịch sử trò chuyện" });
  } catch (error) {
    console.error("Lỗi xóa lịch sử trò chuyện:", error);
    res.status(500).json({ success: false, message: "Lỗi Server" });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  uploadFile,
  markAsRead,
  saveCallLog,
  clearConversationHistory
};