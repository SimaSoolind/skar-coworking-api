// Kollar att servern visar både frontenden och API:t på samma adress. Kräver att frontend/dist är byggd
import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import express from 'express';
import type { Request, Response } from 'express';
import { errorHandler } from '../src/middleware/error-handler.js';

process.env.JWT_SECRET = 'test-hemlighet-bara-for-tester';
const { app } = await import('../src/app.js');
const sendMissingPage = (req: Request, res: Response) => {
  res.sendFile('/finns-inte/index.html');
};
describe('Servern visar frontenden och API:t på en adress', () => {
  it('GET /rooms visar sidan, inte API:t', async () => {
    const response = await supertest(app).get('/rooms');
    expect(response.status).toBe(200);
    expect(response.type).toBe('text/html');
  });

  it('POST /api/register utan body ger 400 från API:t', async () => {
    const response = await supertest(app).post('/api/register');
    expect(response.status).toBe(400);
  });

  it('okänd API-adress ger 404 som JSON', async () => {
    const response = await supertest(app).get('/api/finns-inte');
    expect(response.status).toBe(404);
    expect(response.type).toBe('application/json');
  });

  it('visar inga filer utanför frontend/dist', async () => {
    const envResponse = await supertest(app).get('/.env');
    const packageResponse = await supertest(app).get('/%2e%2e/package.json');
    expect(envResponse.text).not.toContain('JWT_SECRET');
    expect(packageResponse.text).not.toContain('coworking-api');
  });

  it('saknad sida visar inte serverns sökväg', async () => {
    const testApp = express();
    testApp.get('/', sendMissingPage);
    testApp.use(errorHandler);
    const response = await supertest(testApp).get('/');
    expect(response.text).not.toContain('finns-inte');
  });
});
