// Bygger appen: säkerhet, JSON, alla adresser och felhanteraren sist.
import { errorHandler } from './middleware/error-handler.js';
import helmet from 'helmet';
import express from 'express';
import allRoutes from './routes/all-routes.js';


export const app = express();

app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  console.log('servern startar');
  res.json({ message: 'servern funkar' });
});
app.use(allRoutes);
app.use(errorHandler);
