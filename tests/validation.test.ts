// Kollar att zod stoppar felaktig data med 400 och ett svenskt meddelande. Alla adresser börjar med /api
import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import jwt from 'jsonwebtoken';

const secret = 'test-hemlighet-bara-for-tester';
process.env.JWT_SECRET = secret;
const { app } = await import('../src/app.js');

const userToken = jwt.sign({ id: 1, role: 'User' }, secret);
const adminToken = jwt.sign({ id: 1, role: 'Admin' }, secret);

const validBooking = {
  room_id: 1,
  start_time: '2026-12-20T09:00:00Z',
  end_time: '2026-12-20T10:00:00Z',
};
const validRoom = { name: 'Rum A', capacity: 4, type: 'workspace' };
const validUser = { username: 'sima', password: 'langtlosenord' };

const postBooking = (body: object) => {
  return supertest(app)
    .post('/api/bookings')
    .set('Authorization', `Bearer ${userToken}`)
    .send(body);
};

const postRoom = (body: object) => {
  return supertest(app)
    .post('/api/rooms')
    .set('Authorization', `Bearer ${adminToken}`)
    .send(body);
};

const postRegister = (body: object) => {
  return supertest(app).post('/api/register').send(body);
};

const postLogin = (body: object) => {
  return supertest(app).post('/api/login').send(body);
};

describe('Felaktig data vid ny bokning ger 400', () => {
  it('room_id som text', async () => {
    const response = await postBooking({ ...validBooking, room_id: '7' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Rum-id måste vara ett heltal');
  });

  it('room_id 0', async () => {
    const response = await postBooking({ ...validBooking, room_id: 0 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Rum-id måste vara minst 1');
  });

  it('start_time som inte är ett datum', async () => {
    const response = await postBooking({ ...validBooking, start_time: 'igår' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Starttid måste vara ett datum, t.ex. 2026-12-20T09:00:00Z');
  });

  it('end_time som inte är ett datum', async () => {
    const response = await postBooking({ ...validBooking, end_time: 'igår' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Sluttid måste vara ett datum, t.ex. 2026-12-20T10:00:00Z');
  });

  it('extra fält user_id', async () => {
    const response = await postBooking({ ...validBooking, user_id: 2 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Felaktig data vid nytt rum ger 400', () => {
  it('capacity som text', async () => {
    const response = await postRoom({ ...validRoom, capacity: '4' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Kapacitet måste vara ett heltal');
  });

  it('capacity 1.5', async () => {
    const response = await postRoom({ ...validRoom, capacity: 1.5 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Kapacitet måste vara ett heltal');
  });

  it('capacity 0', async () => {
    const response = await postRoom({ ...validRoom, capacity: 0 });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Kapacitet måste vara minst 1');
  });

  it('type kök', async () => {
    const response = await postRoom({ ...validRoom, type: 'kök' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Typ måste vara workspace eller conference');
  });

  it('utan name', async () => {
    const response = await postRoom({ capacity: 4, type: 'workspace' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Namn saknas');
  });

  it('extra fält color', async () => {
    const response = await postRoom({ ...validRoom, color: 'blå' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Felaktig data vid registrering ger 400', () => {
  it('lösenord för kort', async () => {
    const response = await postRegister({ ...validUser, password: 'abc' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Lösenordet måste ha minst 8 tecken');
  });

  it('utan username', async () => {
    const response = await postRegister({ password: 'langtlosenord' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamn saknas');
  });

  it('username för kort', async () => {
    const response = await postRegister({ ...validUser, username: 'ab' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamnet måste ha minst 3 tecken');
  });

  it('username med mellanslag', async () => {
    const response = await postRegister({ ...validUser, username: 'Nora Svensson' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamnet får bara ha bokstäver, siffror, - och _');
  });

  it('username med <script>', async () => {
    const response = await postRegister({ ...validUser, username: '<script>' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamnet får bara ha bokstäver, siffror, - och _');
  });

  it('extra fält role', async () => {
    const response = await postRegister({ ...validUser, role: 'Admin' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Felaktig data vid inloggning ger 400', () => {
  it('utan password', async () => {
    const response = await postLogin({ username: 'sima' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Lösenord saknas');
  });

  it('tomt password', async () => {
    const response = await postLogin({ ...validUser, password: '' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Lösenord saknas');
  });

  it('extra fält role', async () => {
    const response = await postLogin({ ...validUser, role: 'Admin' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Felmeddelanden visar inga engelska zod-ord', () => {
  it('bokning', async () => {
    const response = await postBooking({ room_id: 'x', start_time: 1, end_time: 2, user_id: 2 });
    expect(response.status).toBe(400);
    expect(response.body.error).not.toMatch(/Invalid|expected|Unrecognized/);
  });

  it('rum', async () => {
    const response = await postRoom({ name: 5, capacity: 'x', type: 1, color: 'blå' });
    expect(response.status).toBe(400);
    expect(response.body.error).not.toMatch(/Invalid|expected|Unrecognized/);
  });

  it('registrering', async () => {
    const response = await postRegister({ role: 'Admin', password: 1 });
    expect(response.status).toBe(400);
    expect(response.body.error).not.toMatch(/Invalid|expected|Unrecognized/);
  });
});
