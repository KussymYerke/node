import { createServer } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();
const server = createServer(app);

server.listen(env.PORT, () => {
  console.log(
    JSON.stringify({
      level: 'info',
      message: 'Server started',
      port: env.PORT,
      environment: env.NODE_ENV,
    }),
  );
});

function shutdown(signal: NodeJS.Signals): void {
  console.log(JSON.stringify({ level: 'info', message: 'Graceful shutdown started', signal }));

  server.close((error) => {
    if (error) {
      console.error(JSON.stringify({ level: 'error', message: error.message }));
      process.exit(1);
    }

    console.log(JSON.stringify({ level: 'info', message: 'Server stopped' }));
    process.exit(0);
  });

  setTimeout(() => {
    console.error(JSON.stringify({ level: 'error', message: 'Forced shutdown after timeout' }));
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
process.on('unhandledRejection', (reason) => {
  console.error(JSON.stringify({ level: 'error', message: 'Unhandled rejection', reason }));
});
process.on('uncaughtException', (error) => {
  console.error(JSON.stringify({ level: 'error', message: 'Uncaught exception', error: error.message }));
  process.exit(1);
});
