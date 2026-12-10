import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { requireAuth } from './auth';
import { prisma } from './db';
import { httpLogger } from './logger';
import { tasksRouter } from './routes/tasks';
import { authRouter } from './routes/auth';
import { githubRouter } from './routes/github';

export const app = express();

// Render terminates TLS and forwards the client IP through one proxy.
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
// Only the deployed frontend may call the API cross-origin. In dev the Vite proxy makes requests same-origin.
const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : false }));
app.use(httpLogger);
app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', db: 'ok' });
  } catch (err) {
    _req.log.error({ err }, 'health check: database unreachable');
    res.status(503).json({ status: 'error', db: 'unreachable' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/tasks', requireAuth, tasksRouter);
app.use('/api/integrations/github', requireAuth, githubRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // Body-parser errors (malformed JSON, body too large) are client errors; never echo their details.
  if (typeof err.status === 'number' && err.status >= 400 && err.status < 500) {
    const message =
      err.type === 'entity.parse.failed'
        ? 'Invalid JSON body'
        : err.type === 'entity.too.large'
          ? 'Request body too large'
          : 'Invalid request body';
    res.status(err.status).json({ error: message });
    return;
  }
  // Full error + stack go to the server log only; the client gets the request id to quote in a bug report.
  req.log.error({ err }, 'unhandled error');
  res.status(500).json({ error: 'Internal error', requestId: req.id });
};
app.use(errorHandler);
