import mongoose from 'mongoose'

const allowedActions = ['arrosage', 'engrais', 'rempotage', 'taille']
const allowedKinds = ['care', 'observation']
const allowedSources = ['user', 'sensor']

const careLogSchema = new mongoose.Schema(
  {
    plantId: { type: Number, required: true, min: 1, validate: Number.isInteger },
    kind: { type: String, enum: allowedKinds, required: true },
    action: { type: String, enum: allowedActions, required: true, validate: Number.isInteger },
    heightCm: { type: Number, required: true, min: 0 },
    symptoms: { type: [String], default: [] },
    photoUrl: { type: String, default: '' },
    source: { type: String, enum: allowedSources, required: true },
    date: { type: Date, default: Date.now }

  },
  {
    timestamps: true
  }
)

export default mongoose.model('careLog', careLogSchema, 'careLogs')
