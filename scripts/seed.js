/**
 * Seeds the database with one demo account per role plus a sample course.
 * Run with: npm run seed
 * Requires MONGODB_URI in your .env.local (or environment).
 */
require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to .env.local first.');
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, unique: true },
    passwordHash: String,
    role: String,
    registryId: { type: String, unique: true, sparse: true },
    phone: String,
    department: String,
    yearOfStudy: Number,
    enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    guardianName: String,
    designation: String,
    assignedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    status: { type: String, default: 'active' },
  },
  { timestamps: true }
);

const CourseSchema = new mongoose.Schema(
  {
    code: { type: String, unique: true },
    title: String,
    department: String,
    credits: Number,
    semester: Number,
    schedule: String,
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    capacity: Number,
  },
  { timestamps: true }
);

async function run() {
  await mongoose.connect(MONGODB_URI);
  const User = mongoose.model('User', UserSchema);
  const Course = mongoose.model('Course', CourseSchema);

  const accounts = [
    {
      name: 'Avery Quinn',
      email: 'admin@ridgeway.edu',
      password: 'admin123',
      role: 'admin',
      registryId: 'REG-0001',
      department: 'Registrar\'s Office',
    },
    {
      name: 'Dr. Priya Nair',
      email: 'teacher@ridgeway.edu',
      password: 'teacher123',
      role: 'teacher',
      registryId: 'FAC-1001',
      department: 'Computer Science',
      designation: 'Associate Professor',
    },
    {
      name: 'Jordan Lee',
      email: 'student@ridgeway.edu',
      password: 'student123',
      role: 'student',
      registryId: 'STU-2001',
      department: 'Computer Science',
      yearOfStudy: 2,
    },
  ];

  const createdUsers = {};

  for (const acc of accounts) {
    const existing = await User.findOne({ email: acc.email });
    if (existing) {
      console.log(`Skipping ${acc.email} — already exists.`);
      createdUsers[acc.role] = existing;
      continue;
    }
    const passwordHash = await bcrypt.hash(acc.password, 10);
    const user = await User.create({ ...acc, passwordHash });
    createdUsers[acc.role] = user;
    console.log(`Created ${acc.role}: ${acc.email} / ${acc.password}`);
  }

  let course = await Course.findOne({ code: 'CS101' });
  if (!course) {
    course = await Course.create({
      code: 'CS101',
      title: 'Introduction to Computer Science',
      department: 'Computer Science',
      credits: 4,
      semester: 1,
      schedule: 'Mon/Wed 10:00–11:30',
      teacher: createdUsers.teacher?._id,
      students: createdUsers.student ? [createdUsers.student._id] : [],
      capacity: 60,
    });
    console.log('Created sample course CS101.');

    if (createdUsers.teacher) {
      await User.findByIdAndUpdate(createdUsers.teacher._id, {
        $addToSet: { assignedCourses: course._id },
      });
    }
    if (createdUsers.student) {
      await User.findByIdAndUpdate(createdUsers.student._id, {
        $addToSet: { enrolledCourses: course._id },
      });
    }
  } else {
    console.log('Sample course CS101 already exists, skipping.');
  }

  console.log('\nSeed complete.');
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
