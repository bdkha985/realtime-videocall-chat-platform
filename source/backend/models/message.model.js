const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    messageType: { type: String, enum: ['text', 'image', 'video', 'video_call', 'system', 'file'], default: 'text' },
    attachments: [{ url: String, fileType: String }],
    seenBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    callDetails: {
        status: {
            type: String,
            enum: ['missed', 'declined', 'accepted', 'ended'],
            default: null
        },
        duration: { type: Number, default: 0 },
    }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
