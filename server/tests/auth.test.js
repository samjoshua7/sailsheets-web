const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe('Health & Auth API', () => {
  test('GET /api/health returns 200 ok without auth', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('POST /api/auth/register creates a pending student and returns token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullname: 'Jack Sparrow',
      email: 'Jack@Pearl.edu',
      password: 'password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user).toMatchObject({
      fullname: 'Jack Sparrow',
      email: 'jack@pearl.edu',
      role: 'student',
      status: 'pending',
    });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  test('POST /api/auth/register rejects duplicate email and invalid inputs', async () => {
    await request(app).post('/api/auth/register').send({
      fullname: 'Jack Sparrow',
      email: 'jack@pearl.edu',
      password: 'password123',
    });

    const dup = await request(app).post('/api/auth/register').send({
      fullname: 'Jack 2',
      email: 'jack@pearl.edu',
      password: 'password123',
    });
    expect(dup.status).toBe(409);

    const invalid = await request(app).post('/api/auth/register').send({
      fullname: '',
      email: 'not-an-email',
      password: '123',
    });
    expect(invalid.status).toBe(400);
    expect(invalid.body.message).toBe('Validation failed');
    expect(Array.isArray(invalid.body.errors)).toBe(true);
    expect(invalid.body.errors.length).toBe(3);
  });

  test('POST /api/auth/login authenticates valid user and rejects bad password', async () => {
    await request(app).post('/api/auth/register').send({
      fullname: 'Will Turner',
      email: 'will@pearl.edu',
      password: 'secret123',
    });

    const ok = await request(app).post('/api/auth/login').send({
      email: 'will@pearl.edu',
      password: 'secret123',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.token).toBeTruthy();

    const bad = await request(app).post('/api/auth/login').send({
      email: 'will@pearl.edu',
      password: 'wrong',
    });
    expect(bad.status).toBe(401);
  });

  test('GET /api/auth/me reads fresh role/status from DB and rejects missing token', async () => {
    const noAuth = await request(app).get('/api/auth/me');
    expect(noAuth.status).toBe(401);

    const reg = await request(app).post('/api/auth/register').send({
      fullname: 'Elizabeth Swann',
      email: 'elizabeth@pearl.edu',
      password: 'password123',
    });

    await User.findByIdAndUpdate(reg.body.user.id, { status: 'active', role: 'editor' });

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.status).toBe('active');
    expect(me.body.user.role).toBe('editor');
  });
});

describe('Google Auth API', () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  const originalFetch = global.fetch;
  const originalProjectId = process.env.FIREBASE_PROJECT_ID;

  function signGoogleIdToken(claims) {
    return jwt.sign(
      {
        aud: 'test-firebase-project',
        iss: 'https://securetoken.google.com/test-firebase-project',
        sub: 'google-uid-123',
        email: 'gibbs@pearl.edu',
        email_verified: true,
        name: 'Joshamee Gibbs',
        firebase: { sign_in_provider: 'google.com' },
        ...claims,
      },
      privateKey,
      { algorithm: 'RS256', keyid: 'test-kid', expiresIn: '1h' }
    );
  }

  beforeEach(() => {
    process.env.FIREBASE_PROJECT_ID = 'test-firebase-project';
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => 'max-age=3600' },
      json: async () => ({ 'test-kid': publicKey }),
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    if (originalProjectId === undefined) {
      delete process.env.FIREBASE_PROJECT_ID;
    } else {
      process.env.FIREBASE_PROJECT_ID = originalProjectId;
    }
  });

  test('POST /api/auth/google rejects unverified email or non-Google provider', async () => {
    const unverifiedToken = signGoogleIdToken({ email_verified: false });
    const res1 = await request(app)
      .post('/api/auth/google')
      .send({ idToken: unverifiedToken });
    expect(res1.status).toBe(403);

    const wrongProviderToken = signGoogleIdToken({
      firebase: { sign_in_provider: 'password' },
    });
    const res2 = await request(app)
      .post('/api/auth/google')
      .send({ idToken: wrongProviderToken });
    expect(res2.status).toBe(403);
  });

  test('POST /api/auth/google links to existing password account and clears passwordHash', async () => {
    await request(app).post('/api/auth/register').send({
      fullname: 'Joshamee Gibbs',
      email: 'gibbs@pearl.edu',
      password: 'old-password-123',
    });

    const idToken = signGoogleIdToken({});
    const googleRes = await request(app)
      .post('/api/auth/google')
      .send({ idToken });
    expect(googleRes.status).toBe(200);
    expect(googleRes.body.token).toBeTruthy();

    const updatedUser = await User.findOne({ email: 'gibbs@pearl.edu' });
    expect(updatedUser.googleUid).toBe('google-uid-123');
    expect(updatedUser.passwordHash).toBeUndefined();

    const oldLogin = await request(app).post('/api/auth/login').send({
      email: 'gibbs@pearl.edu',
      password: 'old-password-123',
    });
    expect(oldLogin.status).toBe(401);
  });
});
