import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';

const secret = 'test-hemlighet-bara-for-tester';
process.env.JWT_SECRET = secret;
const { app } = await import('../src/app.js');

const adminToken = jwt.sign({ id: 1, role: 'Admin' }, secret);
const validRoom = { name: 'Rum A', capacity: 4, type: 'workspace' };

const postRoom = (body: object) => {
  return supertest(app)
    .post('/rooms')
    .set('Authorization', `Bearer ${adminToken}`)
    .send(body);
};

describe('Felaktig data vid nytt rum ger 400', () => {
  it('capacity som text ger 400 med svenskt meddelande', async () => {
    const response = await postRoom({ ...validRoom, capacity: '4' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Kapacitet måste vara ett heltal');
  });

  it('capacity 1.5 ger 400 med svenskt meddelande', async () => {
    const response = await postRoom({ ...validRoom, capacity: 1.5 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Kapacitet måste vara ett heltal');
  });

  it('capacity 0 ger 400 med svenskt meddelande', async () => {
    const response = await postRoom({ ...validRoom, capacity: 0 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Kapacitet måste vara minst 1');
  });

  it('type kök ger 400 med svenskt meddelande', async () => {
    const response = await postRoom({ ...validRoom, type: 'kök' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Typ måste vara workspace eller conference');
  });

  it('utan name ger 400 med svenskt meddelande', async () => {
    const response = await postRoom({ capacity: 4, type: 'workspace' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Namn saknas');
  });

  it('extra fält ger 400 med svenskt meddelande', async () => {
    const response = await postRoom({ ...validRoom, color: 'blå' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Rumsschemat visar inga interna detaljer', () => {
  it('felmeddelandet innehåller inga engelska zod-ord', async () => {
    const response = await postRoom({ name: 5, capacity: 'x', type: 1, color: 'blå' });
    expect(response.status).toBe(400);
    expect(response.body.error).not.toMatch(/Invalid|expected|Unrecognized/);
  });
});
