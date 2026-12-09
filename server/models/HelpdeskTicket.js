import mongoose from 'mongoose'

const replySchema = new mongoose.Schema({
  author: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: false })

const helpdeskTicketSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
  category: { type: String, enum: ['Academic', 'Fees', 'Technical', 'Other'], default: 'Academic' },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  message: { type: String, required: true, trim: true, maxlength: 4000 },
  status: { type: String, enum: ['Open', 'In progress', 'Resolved'], default: 'Open' },
  replies: { type: [replySchema], default: [] }
}, { timestamps: true })

helpdeskTicketSchema.index({ student: 1, createdAt: -1 })

export default mongoose.model('HelpdeskTicket', helpdeskTicketSchema)
