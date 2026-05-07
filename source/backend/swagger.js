const swaggerAutogen = require('swagger-autogen')();
const fs = require('fs');

const doc = {
  info: {
    title: 'Real-time Chat Platform API',
    description: 'API Documentation for the Fullstack MERN Application. Generated automatically via swagger-autogen.'
  },
  host: 'localhost:8080',
  basePath: '/api/v1',
  schemes: ['http']
};

const outputFile = './swagger-output.json';
const routes = ['./routes/index.routes.js'];

swaggerAutogen(outputFile, routes, doc).then(() => {
    console.log("Đã định dạng thành công API Docs tại 'backend/swagger-output.json'");
});
