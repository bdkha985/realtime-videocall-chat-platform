const express = require('express');
const router = express.Router();
const messageController = require('../../controllers/message/message.controller');
const upload = require('../../middlewares/upload.middleware');
const authMiddleware = require('../../middlewares/auth.middleware');


router.use(authMiddleware);

router.get('/:conversationId', messageController.getMessages);

router.post('/', messageController.sendMessage);

router.post('/upload', upload.single('file'), messageController.uploadFile);

router.put('/:conversationId/read', messageController.markAsRead);

router.post('/:conversationId/call-log', messageController.saveCallLog);

router.delete('/:conversationId/clear', messageController.clearConversationHistory);

module.exports = router;