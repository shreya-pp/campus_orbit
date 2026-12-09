import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['Student', 'Faculty', 'Admin'], required: true, default: 'Student' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null },
  tokenVersion: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

export default mongoose.model('User', userSchema)
