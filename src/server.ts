import { app } from './app.js';
import { env } from './config/env.js';
import { closePostgresPool } from './database/postgres.js';

const server = app.listen(env.PORT, () => {
  console.info(`University Services Backend started on http://localhost:${env.PORT}`);
});

async function shutdown(signal: string): Promise<void> {
  console.info(`${signal} received. Starting graceful shutdown.`);

  server.close(async (error) => {
    if (error) {
      console.error('HTTP server shutdown failed', error);
      process.exitCode = 1;
    }

    await closePostgresPool();
    process.exit();
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
