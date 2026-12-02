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
    },
    waterEveryDays: {
      type: Number,
      min: 1
    },
    tempMinC: {
      type: Number
    },
    tempMaxC: {
      type: Number
    },
    soilPh: {
      type: Number,
      min: 0,
      max: 14
    },
    spacingCm: {
      type: Number,
      min: 0
    },
    companions: {
      type: [String],
      default: []
    },
    incompatibles: {
      type: [String],
      default: []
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
