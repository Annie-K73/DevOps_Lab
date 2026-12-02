import mongoose from 'mongoose'

const allowedActions = ['arrosage', 'engrais', 'rempotage', 'taille']
const allowedKinds = ['care', 'observation']
const allowedSources = ['user', 'sensor']

const careLogSchema = new mongoose.Schema(
  {
    plantId: { type: Number, required: true, min: 1, validate: Number.isInteger },
    kind: { type: String, enum: allowedKinds, required: true },
    action: { type: String, enum: allowedActions, required: true },
    heightCm: { type: Number, required: true, min: 0, validate: Number.isInteger },
    symptoms: { type: [String], default: [] },
    photoUrl: { type: String, default: '' },
    source: { type: String, enum: allowedSources, required: true },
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
