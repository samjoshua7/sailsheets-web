require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Semester = require('./models/Semester');

async function seed() {
  await connectDB();

  const fullname = process.env.ADMIN_FULLNAME || 'Captain Admin';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
  }

  let admin = await User.findOne({ email });
  if (!admin) {
    const passwordHash = await bcrypt.hash(password, 10);
    admin = await User.create({
      fullname,
      email,
      passwordHash,
      role: 'admin',
      status: 'active',
    });
    console.log(`Created admin user: ${admin.email}`);
  } else {
    console.log(`Admin user already exists: ${admin.email}`);
  }

  let semester = await Semester.findOne({ isCurrent: true });
  if (!semester) {
    semester = await Semester.create({
      name: '2025-26 Odd',
      isCurrent: true,
      subjects: [
        { code: 'CS301', name: 'Data Structures & Algorithms' },
        { code: 'CS302', name: 'Operating Systems' },
        { code: 'CS303', name: 'Database Management Systems' },
        { code: 'CS304', name: 'Computer Networks' },
        { code: 'MA301', name: 'Discrete Mathematics' },
      ],
    });
    console.log(`Created current semester: ${semester.name} (${semester.subjects.length} subjects)`);
  } else {
    console.log(`Current semester already exists: ${semester.name}`);
  }

  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
