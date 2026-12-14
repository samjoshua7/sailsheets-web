const request = require('supertest');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');
const Semester = require('../models/Semester');
const Completion = require('../models/Completion');
const { connectTestDB, clearTestDB, closeTestDB } = require('./setup');

async function createUserAndLogin({ fullname, email, role, status }) {
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await User.create({ fullname, email, passwordHash, role, status });
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'password123' });
  return { id: user._id, token: res.body.token };
}

async function seedSemester() {
  return Semester.create({
    name: '2025-26 Odd',
    isCurrent: true,
    subjects: [
      { code: 'CS301', name: 'Data Structures' },
      { code: 'CS302', name: 'Operating Systems' },
    ],
  });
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

describe('Homework & Completion API', () => {
  test('Pending user is blocked from homework board', async () => {
    await seedSemester();
    const { token } = await createUserAndLogin({
      fullname: 'Pending Student',
      email: 'pending@pearl.edu',
      role: 'student',
      status: 'pending',
    });

    const res = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  test('Active student can view board, but cannot create or delete homework', async () => {
    const semester = await seedSemester();
    const { token: studentToken } = await createUserAndLogin({
      fullname: 'Active Student',
      email: 'student@pearl.edu',
      role: 'student',
      status: 'active',
    });

    const board = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(board.status).toBe(200);
    expect(board.body.subjects).toHaveLength(2);
    expect(board.body.subjects[0].homework).toBeNull();

    const forbidden = await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        subjectId: semester.subjects[0]._id,
        date: '2026-12-14',
        task: 'Unauthorized task',
      });
    expect(forbidden.status).toBe(403);
  });

  test('Validation rejects bad date formats and empty tasks', async () => {
    const semester = await seedSemester();
    const { token: editorToken } = await createUserAndLogin({
      fullname: 'Editor User',
      email: 'editor@pearl.edu',
      role: 'editor',
      status: 'active',
    });

    const badGet = await request(app)
      .get('/api/homework?date=14-12-2026')
      .set('Authorization', `Bearer ${editorToken}`);
    expect(badGet.status).toBe(400);

    const badPut = await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        subjectId: semester.subjects[0]._id,
        date: 'invalid',
        task: '   ',
      });
    expect(badPut.status).toBe(400);
    expect(badPut.body.errors).toEqual(
      expect.arrayContaining([
        'date must be in YYYY-MM-DD format',
        'task is required',
      ])
    );
  });

  test('Editor CRUD + task change and delete reset completions', async () => {
    const semester = await seedSemester();
    const subjectId = semester.subjects[0]._id;

    const { token: editorToken } = await createUserAndLogin({
      fullname: 'Editor User',
      email: 'editor@pearl.edu',
      role: 'editor',
      status: 'active',
    });
    const student = await createUserAndLogin({
      fullname: 'Student User',
      email: 'student@pearl.edu',
      role: 'student',
      status: 'active',
    });

    // Create homework
    const created = await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ subjectId, date: '2026-12-14', task: 'Read chapter 3' });
    expect(created.status).toBe(201);
    const hwId = created.body.homework.id;

    // Seed a completion record and verify board reflects completed: true
    await Completion.create({ userId: student.id, homeworkId: hwId });
    const board1 = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${student.token}`);
    expect(board1.body.subjects[0].homework.completed).toBe(true);

    // Editor updates task text -> completion should reset
    const updated = await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ subjectId, date: '2026-12-14', task: 'Read chapter 3 and solve Q1-Q5' });
    expect(updated.status).toBe(200);

    const board2 = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${student.token}`);
    expect(board2.body.subjects[0].homework.completed).toBe(false);

    // Seed completion again, then delete homework -> completions are also deleted
    await Completion.create({ userId: student.id, homeworkId: hwId });
    const del = await request(app)
      .delete(`/api/homework/${hwId}`)
      .set('Authorization', `Bearer ${editorToken}`);
    expect(del.status).toBe(200);
    expect(await Completion.countDocuments({ homeworkId: hwId })).toBe(0);

    const board3 = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${student.token}`);
    expect(board3.body.subjects[0].homework).toBeNull();
  });

  test('Monthly summary returns task counts per day and validates month format', async () => {
    const semester = await seedSemester();
    const { token: editorToken } = await createUserAndLogin({
      fullname: 'Editor User',
      email: 'editor@pearl.edu',
      role: 'editor',
      status: 'active',
    });
    const student = await createUserAndLogin({
      fullname: 'Student User',
      email: 'student@pearl.edu',
      role: 'student',
      status: 'active',
    });

    const hw1 = await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ subjectId: semester.subjects[0]._id, date: '2026-12-14', task: 'Task 1' });
    await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ subjectId: semester.subjects[1]._id, date: '2026-12-14', task: 'Task 2' });
    await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({ subjectId: semester.subjects[0]._id, date: '2026-12-18', task: 'Task 3' });

    await Completion.create({ userId: student.id, homeworkId: hw1.body.homework.id });

    const summary = await request(app)
      .get('/api/homework/month?month=2026-12')
      .set('Authorization', `Bearer ${student.token}`);
    expect(summary.status).toBe(200);
    expect(summary.body.month).toBe('2026-12');
    expect(summary.body.days).toEqual({
      '2026-12-14': { total: 2, completed: 1 },
      '2026-12-18': { total: 1, completed: 0 },
    });

    const badMonth = await request(app)
      .get('/api/homework/month?month=2026-13')
      .set('Authorization', `Bearer ${student.token}`);
    expect(badMonth.status).toBe(400);
  });

  test('PUT and DELETE /api/homework/:id/completion toggle student completion', async () => {
    const semester = await seedSemester();
    const { token: editorToken } = await createUserAndLogin({
      fullname: 'Editor User',
      email: 'editor@pearl.edu',
      role: 'editor',
      status: 'active',
    });
    const student = await createUserAndLogin({
      fullname: 'Student User',
      email: 'student@pearl.edu',
      role: 'student',
      status: 'active',
    });

    const created = await request(app)
      .put('/api/homework')
      .set('Authorization', `Bearer ${editorToken}`)
      .send({
        subjectId: semester.subjects[0]._id,
        date: '2026-12-14',
        task: 'Complete lab 4',
      });
    expect(created.status).toBe(201);
    const hwId = created.body.homework.id;

    const putRes = await request(app)
      .put(`/api/homework/${hwId}/completion`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(putRes.status).toBe(200);
    expect(putRes.body).toEqual({ completed: true });

    const boardAfterPut = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${student.token}`);
    expect(boardAfterPut.body.subjects[0].homework.completed).toBe(true);

    const delRes = await request(app)
      .delete(`/api/homework/${hwId}/completion`)
      .set('Authorization', `Bearer ${student.token}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body).toEqual({ completed: false });

    const boardAfterDel = await request(app)
      .get('/api/homework?date=2026-12-14')
      .set('Authorization', `Bearer ${student.token}`);
    expect(boardAfterDel.body.subjects[0].homework.completed).toBe(false);
  });
});
