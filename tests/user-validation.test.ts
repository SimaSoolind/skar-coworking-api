import { describe, it, expect } from 'vitest';
import supertest from 'supertest';

process.env.JWT_SECRET = 'test-hemlighet-bara-for-tester';
const { app } = await import('../src/app.js');

const validRegister = { username: 'sima', password: 'langtlosenord' };
const validLogin = { username: 'sima', password: 'langtlosenord' };

describe('Felaktig data vid registrering ger 400', () => {
  it('lösenord för kort ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ ...validRegister, password: 'abc' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Lösenordet måste ha minst 8 tecken');
  });

  it('utan username ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ password: 'langtlosenord' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamn saknas');
  });

  it('username för kort ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ ...validRegister, username: 'ab' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamnet måste ha minst 3 tecken');
  });

  it('username med mellanslag ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ ...validRegister, username: 'Nora Svensson' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamnet får bara ha bokstäver, siffror, - och _');
  });

  it('username med <script> ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ ...validRegister, username: '<script>' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamnet får bara ha bokstäver, siffror, - och _');
  });

  it('extra fält role ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ ...validRegister, role: 'Admin' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });

  it('ingen body alls ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app).post('/register');
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Användarnamn saknas');
  });
});

describe('Felaktig data vid inloggning ger 400', () => {
  it('utan password ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/login')
      .send({ username: 'sima' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Lösenord saknas');
  });

  it('tomt password ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/login')
      .send({ ...validLogin, password: '' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Lösenord saknas');
  });

  it('extra fält ger 400 med svenskt meddelande', async () => {
    const response = await supertest(app)
      .post('/login')
      .send({ ...validLogin, role: 'Admin' });
    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Okänt fält skickades');
  });
});

describe('Användarscheman visar inga interna detaljer', () => {
  it('felmeddelandet innehåller inga engelska zod-ord', async () => {
    const response = await supertest(app)
      .post('/register')
      .send({ role: 'Admin', password: 1 });
    expect(response.status).toBe(400);
    expect(response.body.error).not.toMatch(/Invalid|expected|Unrecognized/);
  });
});
