import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import { tasksRouter } from './routes/tasks';

export const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/tasks', tasksRouter);

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(err.status ?? 500).json({ error: err.message });
};
app.use(errorHandler);
