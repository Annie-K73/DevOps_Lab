import mongoose from 'mongoose'

const plantSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    plantedAt: { type: Date, required: true },
    gridX: { type: Number, required: true },
    gridY: { type: Number, required: true },
    isPotted: { type: Boolean, required: false },
    growthStage: { type: String, required: false },
    status: { type: Boolean, required: false },
    healthScore: { type: Number, required: false },
    photoUrl: { type: String, required: false },
    createdAt: { type: Date, required: true }
  },
  { timestamps: true }
)

export default mongoose.model('Plant', plantSchema, 'Plants')
