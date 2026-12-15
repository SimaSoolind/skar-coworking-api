import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';

const secret = 'test-hemlighet-bara-for-tester';
process.env.JWT_SECRET = secret;
const { app } = await import('../src/app.js');

const userToken = jwt.sign({ id: 1, role: 'User' }, secret);
const validBooking = {
  room_id: 1,
  start_time: '2026-12-20T09:00:00Z',
  end_time: '2026-12-20T10:00:00Z',
};

const postBooking = (body: object) => {
  return supertest(app)
    .post('/bookings')
    .set('Authorization', `Bearer ${userToken}`)
    .send(body);
};

describe('Felaktig data vid ny bokning ger 400', () => {
  it('room_id som text ger 400 med svenskt meddelande', async () => {
    const response = await postBooking({ ...validBooking, room_id: '7' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Rum-id måste vara ett heltal');
  });

  it('room_id 0 ger 400 med svenskt meddelande', async () => {
    const response = await postBooking({ ...validBooking, room_id: 0 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Rum-id måste vara minst 1');
  });

  it('start_time som inte är ett datum ger 400 med svenskt meddelande', async () => {
    const response = await postBooking({ ...validBooking, start_time: 'igår' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      'Starttid måste vara ett datum, t.ex. 2026-12-20T09:00:00Z'
    );
  });

  it('end_time som inte är ett datum ger 400 med svenskt meddelande', async () => {
    const response = await postBooking({ ...validBooking, end_time: 'igår' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe(
      'Sluttid måste vara ett datum, t.ex. 2026-12-20T10:00:00Z'
    );
  });

  it('extra fält user_id ger 400 med svenskt meddelande', async () => {
    const response = await postBooking({ ...validBooking, user_id: 2 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Bokningsschemat visar inga interna detaljer', () => {
  it('felmeddelandet innehåller inga engelska zod-ord', async () => {
    const response = await postBooking({
      room_id: 'x',
      start_time: 1,
      end_time: 2,
      user_id: 2,
    });
    expect(response.status).toBe(400);
    expect(response.body.error).not.toMatch(/Invalid|expected|Unrecognized/);
  });
});
