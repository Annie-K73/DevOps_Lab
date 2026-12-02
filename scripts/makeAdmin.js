// npm run make-admin -- email@exemple.com
import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../src/models/user.model.js'

const email = process.argv[2]

if (!email) {
  console.error('Usage: npm run make-admin -- email@exemple.com')
  process.exit(1)
}

await mongoose.connect(process.env.MONGO_URI)
const user = await User.findOneAndUpdate(
  { email: email.toLowerCase() },
  { role: 'admin' },
  { returnDocument: 'after' }
)
console.log(user ? `${user.email} is now admin` : `No user found with email ${email}`)
await mongoose.disconnect()
