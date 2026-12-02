<<<<<<< HEAD
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

export async function connectToDb () {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected to MongoDB:', mongoose.connection.name)
}
=======
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()

export async function connectToDb () {
  await mongoose.connect(process.env.MONGO_URI)
  console.log('Connected to MongoDB:', mongoose.connection.name)
}

export default mongoose
>>>>>>> bc0b20478a4635a53fce62a67906e12778894276
