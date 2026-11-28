import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';

async function startServer() {
  try {
    await connectDB();
    console.log('MongoDB connected');

    const app = createApp();
    const server = app.listen(env.PORT, () => {
      console.log(`BizBoost AI server listening on port ${env.PORT} (${env.NODE_ENV})`);
    });

    server.once('error', async (error) => {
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
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
