import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

async function startServer() {
  const app = createApp();
  let retryTimer = null;

  const connectWithRetry = async () => {
    try {
      await connectDB();
      console.log('MongoDB connected');
    } catch (error) {
      console.error('MongoDB connection failed:', error.message);
      if (error.name === 'MongooseServerSelectionError') {
        console.error(
          'Ensure MongoDB Atlas Network Access allows this host IP (e.g. 0.0.0.0/0 for Render) and MONGODB_URI is valid. Retrying in 10s...'
        );
      }
      retryTimer = setTimeout(connectWithRetry, 10000);
    }
  };

  const server = app.listen(env.PORT, () => {
    console.log(`BizBoost AI server listening on port ${env.PORT} (${env.NODE_ENV})`);
    connectWithRetry();
  });

  server.once('error', async (error) => {
    if (retryTimer) clearTimeout(retryTimer);
    if (error.code === 'EADDRINUSE') {
      console.error(
        `Port ${env.PORT} is already in use. Stop the other server or set PORT to an available port.`
      );
    } else {
      console.error('Failed to start HTTP server:', error);
    }

    try {
      await disconnectDB();
    } catch (disconnectError) {
      console.error('Failed to disconnect MongoDB after server startup failure:', disconnectError);
    }
    process.exitCode = 1;
  });

  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    if (retryTimer) clearTimeout(retryTimer);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
