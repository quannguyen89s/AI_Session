import { app } from './app';
import { loadConfig, type Config } from './config';
import { logger } from './logger';

let config: Config;
try {
  config = loadConfig();
} catch (err) {
  // Fail fast: refuse to start with a missing or invalid environment.
  logger.fatal((err as Error).message);
  process.exit(1);
}

// Express 5 passes listen errors (e.g. EADDRINUSE) to this callback instead of throwing.
app.listen(config.PORT, (err) => {
  if (err) {
    logger.fatal({ err, port: config.PORT }, 'could not start the HTTP server');
    process.exit(1);
  }
  logger.info({ port: config.PORT }, 'Team Board API listening');
});
