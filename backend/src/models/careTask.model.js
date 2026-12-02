import mongoose from 'mongoose'
import { allowedActions } from './careLogs.model.js'

const careTaskSchema = new mongoose.Schema(
  {
    plantId: { type: Number, required: true, min: 1 },
    type: { type: String, enum: allowedActions, required: true },
    dueAt: { type: Date, required: true },
    recurrenceDays: { type: Number, min: 1, default: null },
    status: { type: String, enum: ['pending', 'done', 'skipped'], default: 'pending' },
    postponeReason: { type: String, default: '' }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => { delete ret._id }
    }
  }
)

export default mongoose.model('CareTask', careTaskSchema, 'CareTasks')
