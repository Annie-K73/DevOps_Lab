// src/models/plants.model.js

import { Double, Int32 } from 'mongodb'
import mongoose from 'mongoose'
const plantSchema = new mongoose.Schema(
  {
    id: { type: Int32, required: true },
    name: { type: String, required: true },
    plantedAt: { type: Date, required: true },
    gridX: { type: Double, required: true },
    gridY: { type: Double, required: true },
    isPotted: { type: Boolean, required: false },
    growthStage: { type: String, required: false },
    status: { type: Boolean, required: false },
    healthScore: { type: Int32, required: false },
    photoUrl: { type: String, required: false },
    createdAt: { type: Date, required: true }
  },
  { timestamps: true }
)

export default mongoose.model('Plant', plantSchema, 'Plants')
