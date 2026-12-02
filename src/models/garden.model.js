<<<<<<< HEAD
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
=======
import mongoose from 'mongoose'
import { formatCity } from '../utils/formatCity.js'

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

// Middleware : met la ville en forme avant chaque création (save)...
gardenSchema.pre('save', function () {
  if (this.isModified('city')) {
    this.city = formatCity(this.city)
  }
})

// ...et avant chaque modification (findByIdAndUpdate ne déclenche pas 'save')
gardenSchema.pre('findOneAndUpdate', function () {
  const update = this.getUpdate()
  if (update?.city !== undefined) update.city = formatCity(update.city)
  if (update?.$set?.city !== undefined) update.$set.city = formatCity(update.$set.city)
})

export default mongoose.model('Garden', gardenSchema, 'gardens')
>>>>>>> bc0b20478a4635a53fce62a67906e12778894276
