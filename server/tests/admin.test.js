const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

async function createUserAndLogin({ fullname, email, role, status }) {
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await User.create({ fullname, email, passwordHash, role, status });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'password123' });
  return { id: String(user._id), token: res.body.token };
}

beforeAll(async () => {
  await connectTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await closeTestDB();
});

describe('Admin API', () => {
  test('Non-admin users are blocked from admin endpoints', async () => {
    const student = await createUserAndLogin({
      fullname: 'Student',
      email: 'student@pearl.edu',
      role: 'student',
      status: 'active',
    });
    const editor = await createUserAndLogin({
      fullname: 'Editor',
      email: 'editor@pearl.edu',
      role: 'editor',
      status: 'active',
    });

    const sRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${student.token}`);
    expect(sRes.status).toBe(403);

    const eRes = await request(app)
      .patch(`/api/admin/users/${student.id}`)
      .set('Authorization', `Bearer ${editor.token}`)
      .send({ role: 'editor' });
    expect(eRes.status).toBe(403);
  });

  test('Admin can list, approve, and promote users, and cannot self-demote', async () => {
    const admin = await createUserAndLogin({
      fullname: 'Captain Admin',
      email: 'admin@pearl.edu',
      role: 'admin',
      status: 'active',
    });
    const pending = await createUserAndLogin({
      fullname: 'New Crew',
      email: 'crew@pearl.edu',
      role: 'student',
      status: 'pending',
    });

    const listRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.users).toHaveLength(2);

    const approveRes = await request(app)
      .patch(`/api/admin/users/${pending.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'active', role: 'editor' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.user.status).toBe('active');
    expect(approveRes.body.user.role).toBe('editor');

    const badRole = await request(app)
      .patch(`/api/admin/users/${pending.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'captain' });
    expect(badRole.status).toBe(400);

    const selfDemote = await request(app)
      .patch(`/api/admin/users/${admin.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'student' });
    expect(selfDemote.status).toBe(400);
  });
});
