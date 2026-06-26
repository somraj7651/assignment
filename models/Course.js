import mongoose from 'mongoose';

const CourseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    title: { type: String, required: true, trim: true },
    department: { type: String, trim: true },
    credits: { type: Number, default: 3 },
    semester: { type: Number, default: 1 },
    schedule: { type: String, trim: true }, // e.g. "Mon/Wed 10:00-11:30"
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    students: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    capacity: { type: Number, default: 60 },
  },
  { timestamps: true }
);

export default mongoose.models.Course || mongoose.model('Course', CourseSchema);
