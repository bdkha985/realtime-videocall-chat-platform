const Conversation = require('../../models/conversation.model');
const User = require('../../models/user.model');
const Message = require('../../models/message.model');

const addMember = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { memberId } = req.body;
        const currentUserId = req.userId;

        const group = await Conversation.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm!" });

        if (group.participants.includes(memberId)) {
            return res.status(400).json({ success: false, message: "Người này đã tồn tại trong nhóm!" });
        }

        group.participants.push(memberId);
        await group.save();

        const addedUser = await User.findById(memberId);
        const adminUser = await User.findById(currentUserId);

        const sysMsg = new Message({
            conversationId: groupId,
            sender: currentUserId,
            content: `${adminUser?.username || 'Một thành viên'} đã thêm ${addedUser?.username || 'thành viên'} vào nhóm.`,
            messageType: 'system'
        });
        await sysMsg.save();
        await Conversation.findByIdAndUpdate(groupId, { lastMessage: sysMsg._id });

        const updatedGroup = await Conversation.findById(groupId).populate('participants', 'username email avatar status');
        res.json({ success: true, message: "Thêm thành viên thành công", group: updatedGroup, systemMessage: sysMsg });
    } catch (error) {
        console.error("Lỗi addMember:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const removeMember = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { memberId } = req.body;
        const currentUserId = req.userId;

        const group = await Conversation.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm!" });

        if (group.admin && group.admin.toString() !== currentUserId) {
            return res.status(403).json({ success: false, message: "Chỉ trưởng nhóm mới có quyền xóa thành viên!" });
        }

        if (group.admin && group.admin.toString() === memberId) {
             return res.status(400).json({ success: false, message: "Không thể tự xóa trưởng nhóm, vui lòng dùng chức năng giải tán." });
        }

        group.participants = group.participants.filter(id => id.toString() !== memberId);
        await group.save();

        const removedUser = await User.findById(memberId);
        const adminUser = await User.findById(currentUserId);

        const sysMsg = new Message({
            conversationId: groupId,
            sender: currentUserId,
            content: `${adminUser?.username || 'Quản trị'} đã mời ${removedUser?.username || 'thành viên'} ra khỏi nhóm.`,
            messageType: 'system'
        });
        await sysMsg.save();
        await Conversation.findByIdAndUpdate(groupId, { lastMessage: sysMsg._id });

        res.json({ success: true, message: "Đã xóa thành viên khỏi nhóm", participants: group.participants, systemMessage: sysMsg });
    } catch (error) {
        console.error("Lỗi removeMember:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const leaveGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const currentUserId = req.userId;

        const group = await Conversation.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm!" });

        if (group.admin && group.admin.toString() === currentUserId) {
            if (group.participants.length > 1) {
                const nextAdmin = group.participants.find(id => id.toString() !== currentUserId);
                group.admin = nextAdmin;
            } else {
                await Conversation.findByIdAndDelete(groupId);
                return res.json({ success: true, message: "Bạn đã rời nhóm, nhóm đã bị giải tán vì không còn ai." });
            }
        }

        group.participants = group.participants.filter(id => id.toString() !== currentUserId);
        await group.save();

        const leftUser = await User.findById(currentUserId);
        const sysMsg = new Message({
            conversationId: groupId,
            sender: currentUserId,
            content: `${leftUser?.username || 'Một thành viên'} đã rời nhóm.`,
            messageType: 'system'
        });
        await sysMsg.save();
        await Conversation.findByIdAndUpdate(groupId, { lastMessage: sysMsg._id });

        res.json({ success: true, message: "Rời nhóm thành công!", systemMessage: sysMsg });
    } catch (error) {
        console.error("Lỗi leaveGroup:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

const disbandGroup = async (req, res) => {
     try {
        const { groupId } = req.params;
        const currentUserId = req.userId;

        const group = await Conversation.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm!" });

        if (group.admin && group.admin.toString() !== currentUserId) {
            return res.status(403).json({ success: false, message: "Chỉ trưởng nhóm mới có quyền giải tán!" });
        }

        await Conversation.findByIdAndDelete(groupId);
        await Message.deleteMany({ conversationId: groupId });

        res.json({ success: true, message: "Đã giải tán nhóm thành công!" });
    } catch (error) {
        console.error("Lỗi disbandGroup:", error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const promoteAdmin = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { memberId } = req.body;
        const currentUserId = req.userId;

        const group = await Conversation.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm!" });

        if (group.admin && group.admin.toString() !== currentUserId) {
            return res.status(403).json({ success: false, message: "Chỉ trưởng nhóm mới có quyền nhường chức!" });
        }

        if (!group.participants.includes(memberId)) {
            return res.status(404).json({ success: false, message: "Thành viên này không có trong nhóm!" });
        }

        group.admin = memberId;
        await group.save();

        res.json({ success: true, message: "Đã nhường quyền trưởng nhóm thành công!" });
    } catch (error) {
        console.error("Lỗi promoteAdmin:", error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const getGroupDetails = async (req, res) => {
    try {
        const { groupId } = req.params;
        const group = await Conversation.findById(groupId).populate('participants', 'username avatar email status').populate('admin', 'username avatar');

        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm" });
        res.json({ success: true, group });
    } catch (error) {
        console.error("Lỗi getGroupDetails:", error);
        res.status(500).json({ success: false, message: error.message });
    }
}

const updateGroup = async (req, res) => {
    try {
        const { groupId } = req.params;
        const { name, avatar } = req.body; 
        const currentUserId = req.userId;

        const group = await Conversation.findById(groupId);
        if (!group) return res.status(404).json({ success: false, message: "Không tìm thấy nhóm!" });
        
        if (group.admin && group.admin.toString() !== currentUserId) {
            return res.status(403).json({ success: false, message: "Chỉ trưởng nhóm mới có quyền sửa thông tin!" });
        }

        const oldName = group.name;
        let sysMsg = null;

        if (name && name !== oldName) {
            group.name = name;
            const adminUser = await User.findById(currentUserId);
            sysMsg = new Message({
                conversationId: groupId,
                sender: currentUserId,
                content: `${adminUser?.username || 'Admin'} đã đổi tên nhóm thành "${name}".`,
                messageType: 'system'
            });
            await sysMsg.save();
            await Conversation.findByIdAndUpdate(groupId, { lastMessage: sysMsg._id });
        }

        if (avatar) {
            group.avatar = avatar;
        }

        await group.save();

        const updated = await Conversation.findById(groupId)
            .populate('participants', 'username email avatar status')
            .populate('admin', 'username avatar');

        res.json({ success: true, group: updated, systemMessage: sysMsg });
    } catch (error) {
        console.error("Lỗi updateGroup:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    addMember,
    removeMember,
    leaveGroup,
    disbandGroup,
    getGroupDetails,
    promoteAdmin,
    updateGroup
};