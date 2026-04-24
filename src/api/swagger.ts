import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '🕷️ Node Crawler API',
      version: '2.0.0',
      description: 'API Web Crawler modern untuk SPA, SSR, dan PWA dengan Playwright.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development Server',
      },
    ],
  },
  // Path ke file yang berisi anotasi Swagger
  apis: ['./src/api/routes/*.ts', './server.ts'], 
};

export const swaggerSpec = swaggerJsdoc(options);
