require('dotenv').config();
const mongoose = require('mongoose');
const amqp = require('amqplib');
const Message = require('./models/message.model');
const Conversation = require('./models/conversation.model');
const dns = require('dns');

dns.setServers(["8.8.8.8", "1.1.1.1"]);

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Worker: Đã kết nối MongoDB'))
  .catch(console.error);

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';

async function startWorker() {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        const channel = await connection.createChannel();

        await channel.assertQueue('chat_messages', { durable: true });
        console.log('Worker đang lắng nghe queue [chat_messages]...');

        channel.prefetch(1);

        channel.consume('chat_messages', async (msg) => {
            if (msg !== null) {
                const data = JSON.parse(msg.content.toString());
                console.log('[Worker] Nhận được tin nhắn mới từ Queue:', data);

                try {

                    const newMessage = new Message(data);

                    await newMessage.save();

                    await Conversation.findByIdAndUpdate(data.conversationId, {
                        lastMessage: newMessage._id,
                        updatedAt: Date.now()
                    });

                    console.log('[Worker] Đã lưu thành công tin vào MongoDB!');
                    channel.ack(msg);
                } catch (dbError) {
                    console.error('[Worker] Lỗi khi lưu DB, ném lại vào queue:', dbError);
                    channel.nack(msg);
                }
            }
        });
    } catch (error) {
        console.error('Lỗi khi khởi chạy Worker:', error);

        setTimeout(startWorker, 5000);
    }
}

startWorker();
