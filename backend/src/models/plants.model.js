import mongoose from 'mongoose'

const plantSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true },
    gardenId: { type: mongoose.Schema.Types.ObjectId, ref: 'Garden', required: true },
    speciesId: { type: String, default: null },
    nickname: { type: String, required: true, trim: true },
    plantedAt: { type: Date, required: true },
    gridX: { type: Number, required: true },
    gridY: { type: Number, required: true },
    isPotted: { type: Boolean, default: false },
    growthStage: { type: String, default: null },
    status: { type: String, enum: ['active', 'archived'], default: 'active' },
    healthScore: { type: Number, min: 0, max: 100, default: 100 },
    photoUrl: { type: String, default: null }
  },
  { timestamps: true, toJSON: { virtuals: true } }
)

plantSchema.virtual('species', {
  ref: 'Species',
  localField: 'speciesId',
  foreignField: 'plantId',
  justOne: true
})

// Monotonic ID: max existing id + 1, so deleted ids are never reused.
plantSchema.pre('validate', async function () {
  if (this.isNew && this.id == null) {
    const max = await this.constructor.findOne().sort({ id: -1 }).lean()
    this.id = max ? max.id + 1 : 1
  }
})

export default mongoose.model('Plant', plantSchema, 'Plants')
