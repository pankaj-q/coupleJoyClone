import http from 'http';
import app from './app';
import { config } from './config';
import { connectDatabase } from './config/database';
import { setupSocket } from './services/socket';

async function start() {
  await connectDatabase();

  const httpServer = http.createServer(app);
  setupSocket(httpServer);

  httpServer.listen(config.port, () => {
    console.log(`[Server] Running on port ${config.port} in ${config.nodeEnv} mode`);
    console.log(`[Server] Health check: http://localhost:${config.port}/health`);
  });
}

start().catch((error) => {
  console.error('[Server] Failed to start:', error);
  process.exit(1);
});
