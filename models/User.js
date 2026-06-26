import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'teacher', 'student'],
      required: true,
      default: 'student',
    },
    // Shared registry identifier (roll number for students, staff ID for teachers/admins)
    registryId: { type: String, trim: true, unique: true, sparse: true },
    phone: { type: String, trim: true },
    department: { type: String, trim: true },

    // Student-only fields
    yearOfStudy: { type: Number },
    enrolledCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],
    guardianName: { type: String, trim: true },

    // Teacher-only fields
    designation: { type: String, trim: true },
    assignedCourses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }],

    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', UserSchema);
