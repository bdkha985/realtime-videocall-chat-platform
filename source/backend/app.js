require('dotenv').config();

const express = require('express');
const http = require('http');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');
const createError = require('http-errors');

const connectDB = require('./config/DBconnect');
const rootRoutes = require('./routes/index.routes');
const initializeSocket = require('./services/socket/socket.service');

const { connectRabbitMQ } = require('./config/rabbitmq');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');

const app = express();

connectDB();
connectRabbitMQ();

app.use(cors());
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

app.use('/api/v1', rootRoutes);

const swaggerFile = path.join(__dirname, 'swagger-output.json');
if (fs.existsSync(swaggerFile)) {
  const swaggerDocument = require('./swagger-output.json');
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
  console.log("Đã mount thành công Swagger UI tại /api-docs");
} else {
  console.log("Không tìm thấy swagger-output.json. Hãy chạy 'npm run swagger' nhé.");
}

app.use(function(req, res, next) {
  next(createError(404, "API không tồn tại!"));
});

app.use(function(err, req, res, next) {
  console.error("Lỗi hệ thống:", err);
  res.status(err.status || 500);
  res.json({
    success: false,
    message: err.message,
    error: req.app.get('env') === 'development' ? err : {}
  });
});

const server = http.createServer(app);

initializeSocket(server);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server đang chạy tại cổng ${PORT}`);
});

if (process.env.RENDER_FREE_MODE === 'true') {
  console.log('Đang kích hoạt Background Worker chạy ngầm cùng API...');
  require('./worker');
}

module.exports = {app, server};
