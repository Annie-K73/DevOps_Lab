import mongoose from 'mongoose'

export const allowedActions = ['water', 'feed', 'cut', 'repot', 'treat', 'pick']
const allowedKinds = ['care', 'observation']
const allowedSources = ['user', 'sensor']

const careLogSchema = new mongoose.Schema(
  {
    plantId: { type: Number, required: true, min: 1, validate: Number.isInteger },
    kind: { type: String, enum: allowedKinds, default: 'care' },
    action: {
      type: String,
      enum: allowedActions,
      required: function () { return this.kind === 'care' }
    },
    heightCm: { type: Number, min: 0, validate: Number.isInteger },
    symptoms: { type: [String], default: [] },
    notes: { type: String, trim: true, default: '' },
    photoUrl: { type: String, default: '' },
    source: { type: String, enum: allowedSources, default: 'user' },
    date: { type: Date, default: Date.now }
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

export default mongoose.model('careLog', careLogSchema, 'CareLogs')
