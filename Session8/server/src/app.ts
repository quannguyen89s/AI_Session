import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { tasksRouter } from './routes/tasks';

export const app = express();

// Only the deployed frontend may call the API cross-origin. In dev the Vite proxy makes requests same-origin.
const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: allowedOrigins.length > 0 ? allowedOrigins : false }));
app.use(express.json());
app.use('/api/tasks', tasksRouter);

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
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
  console.error(err);
  res.status(500).json({ error: 'Internal error' });
};
app.use(errorHandler);
