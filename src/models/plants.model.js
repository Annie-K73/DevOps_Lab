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
    photoUrl: { type: String, required: false }
  },
  { timestamps: true }
)

// Monotonic ID: max existing id + 1, so deleted ids are never reused.
plantSchema.pre('validate', async function () {
  if (this.isNew && this.id == null) {
    const max = await this.constructor.findOne().sort({ id: -1 }).lean()
    this.id = max ? max.id + 1 : 1
  }
})

export default mongoose.model('Plant', plantSchema, 'Plants')
