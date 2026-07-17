import { createApp } from './app';
import { logger } from './lib/logger';

const port = Number(process.env.PORT ?? 3000);

createApp().listen(port, () => {
  logger.info('stayops listening', { port });
});
