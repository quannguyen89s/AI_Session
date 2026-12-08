import { randomUUID } from 'node:crypto';
import pino from 'pino';
import { pinoHttp } from 'pino-http';

export const logger = pino({ level: process.env.LOG_LEVEL ?? 'info' });

// One JSON line per request: method, path, status, duration (ms) and request id.
export const httpLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const id = randomUUID();
    res.setHeader('X-Request-Id', id);
    return id;
  },
  customLogLevel: (_req, res, err) => (err || res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'),
  serializers: {
    req: (req) => ({ id: req.id, method: req.method, path: req.url }),
    res: (res) => ({ status: res.statusCode }),
  },
});
