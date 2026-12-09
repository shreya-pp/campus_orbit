import mongoose from 'mongoose'

const feeItemSchema = new mongoose.Schema({
  description: { type: String, required: true, trim: true },
  amount: { type: Number, min: 0, required: true },
  dueAt: { type: Date, default: null }
}, { _id: false })

const paymentSchema = new mongoose.Schema({
  amount: { type: Number, min: 0, required: true },
  paidAt: { type: Date, required: true },
  reference: { type: String, default: '' }
}, { _id: false })

const feeRecordSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  academicYear: { type: String, required: true, trim: true },
  items: { type: [feeItemSchema], default: [] },
  payments: { type: [paymentSchema], default: [] }
}, { timestamps: true })

feeRecordSchema.index({ student: 1, academicYear: 1 }, { unique: true })

export default mongoose.model('FeeRecord', feeRecordSchema)
