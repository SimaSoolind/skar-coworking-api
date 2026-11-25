// BYGGER APPEN. server.ts startar den.
// Kopplar in middleware och routes.
// Flödet: förfrågan → middleware → routes → controller → databas → svar
// fångar alla fel och visar inga detaljer
import { errorHandler } from './middleware/error-handler.js';

// helmet lägger till säkra HTTP-headers i varje svar
import helmet from 'helmet';

import express from 'express';
// hämta alla adresser från allRoutes
import allRoutes from './routes/all-routes.js';

// export så att server.ts kan starta appen
export const app = express();

// min middleware
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => {
  console.log('servern startar');
  res.json({ message: 'servern funkar' });
});
app.use(allRoutes);
// felhanteraren sist, så att den fångar fel från alla routes
app.use(errorHandler);
