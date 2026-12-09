import mongoose from 'mongoose'

const studentSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  usn: { type: String, required: true, unique: true, uppercase: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true, default: '' },
  department: { type: String, default: 'Information Science and Engineering' },
  semester: { type: Number, min: 1, max: 8 },
  section: { type: String, trim: true },
  collegeName: { type: String, trim: true, default: 'CampusOrbit College' },
  collegeAddress: { type: String, trim: true, default: '' },
  avatarData: { type: Buffer, select: false },
  avatarContentType: { type: String, select: false },
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

export default mongoose.model('Student', studentSchema)
