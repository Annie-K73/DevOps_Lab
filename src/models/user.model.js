import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { formatCity } from '../utils/formatCity.js'

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['gardener', 'admin'], default: 'gardener' },
    city: { type: String, default: null },
    notifPrefs: {
      channels: { type: [String], enum: ['email', 'app', 'push'], default: ['email', 'app'] },
      quietHours: {
        start: { type: String, default: null },
        end: { type: String, default: null }
      },
      summary: { type: String, enum: ['none', 'daily', 'weekly'], default: 'none' }
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret._id
        delete ret.passwordHash
        return ret
      }
    }
  }
)

userSchema.pre('save', function () {
  if (this.isModified('city')) {
    this.city = formatCity(this.city)
  }
})

userSchema.methods.setPassword = async function (password) {
  this.passwordHash = await bcrypt.hash(password, Number(process.env.BCRYPT_ROUNDS) || 10)
}

userSchema.methods.checkPassword = function (password) {
  return bcrypt.compare(password, this.passwordHash)
}

export default mongoose.model('User', userSchema, 'Users')
