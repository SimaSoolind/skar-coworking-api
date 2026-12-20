// Bygger appen: säkerhet, JSON, alla adresser och felhanteraren sist.
import path from 'node:path';
import { requestLogger } from './middleware/request-logger.js';
import { errorHandler } from './middleware/error-handler.js';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import express from 'express';
import type { Request, Response } from 'express';
import allRoutes from './routes/all-routes.js';
const frontendFolder = path.join(import.meta.dirname, '..', 'frontend', 'dist');
const indexPage = path.join(frontendFolder, 'index.html');
const sendApiNotFound = (req: Request, res: Response) => {
  res.status(404).json({ error: 'Adressen finns inte' });
};
const sendIndexPage = (req: Request, res: Response) => {
  res.sendFile(indexPage);
};
export const app = express();
app.use(cookieParser());
app.use(requestLogger);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ message: 'servern funkar', pid: process.pid });
});
app.use('/api', allRoutes);
app.use('/api', sendApiNotFound);
app.use(express.static(frontendFolder, { redirect: false }));
app.get('/{*splat}', sendIndexPage);
app.use(errorHandler);
