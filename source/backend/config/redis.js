const { createClient } = require('redis');

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const redisClient = createClient({
  url: REDIS_URL,
  socket: {
    tls: REDIS_URL.startsWith('rediss://'),
    rejectUnauthorized: false // Cho phép kết nối nếu chứng chỉ tự ký (Upstash đôi khi cần)
  }
});

redisClient.on('error', (err) => console.log('Lỗi Kết Nối Redis:', err));

redisClient.connect().then(() => {
  console.log('Đã kết nối thành công tới Redis (Caching)');
}).catch(console.error);

module.exports = redisClient;
