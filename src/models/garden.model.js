import mongoose from 'mongoose'

const gardenSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, enum: ['indoor', 'outdoor'] },
    city: { type: String, default: null }
  },
  {
    timestamps: true,
    // renvoie "id" au lieu de "_id" et "__v"
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id
        return ret
      }
    }
  }
)

export default mongoose.model('Garden', gardenSchema, 'gardens')
