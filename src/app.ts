// Bygger appen: säkerhet, JSON, alla adresser och felhanteraren sist.
import { requestLogger } from './middleware/request-logger.js';
import { errorHandler } from './middleware/error-handler.js';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import express from 'express';
import allRoutes from './routes/all-routes.js';

export const app = express();
app.use(cookieParser());
app.use(requestLogger);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  console.log('servern startar');
  res.json({ message: 'servern funkar', pid: process.pid });
});
app.use(allRoutes);
app.use(errorHandler);
