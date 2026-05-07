const amqp = require('amqplib');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://localhost:5672';
let channel = null;

const connectRabbitMQ = async () => {
    try {
        const connection = await amqp.connect(RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertQueue('chat_messages', { durable: true });
        console.log('Đã kết nối thành công tới RabbitMQ & Queue chat_messages');
        return channel;
    } catch (error) {
        console.error('Lỗi kết nối RabbitMQ, đang thử lại sau 3 giây...');
        setTimeout(connectRabbitMQ, 3000);
        return null;
    }
};

const sendToQueue = (queueName, data) => {
    if (!channel) {
        console.error('Channel RabbitMQ chưa sẵn sàng!');
        return false;
    }
    return channel.sendToQueue(queueName, Buffer.from(JSON.stringify(data)), { persistent: true });
};

module.exports = { connectRabbitMQ, sendToQueue, getChannel: () => channel };
