
import mongoose from 'mongoose'

const speciesSchema = new mongoose.Schema(
  {
    plantId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    code: {
      type: String,
      trim: true
    },
    botanicalName: {
      type: String,
      required: true,
      trim: true
    },
    commonName: {
      type: String,
      required: true,
      trim: true
    },
    plantType: {
      type: String,
      trim: true
    },
    waterNeeds: {
      type: String,
      trim: true
    },
    lightNeeds: {
      type: String,
      trim: true
    },
    climateZones: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
)

const Species = mongoose.model(
  'Species',
  speciesSchema,
  'Species'
)

export default Species
