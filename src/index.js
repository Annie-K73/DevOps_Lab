import app from './app.js'
import { connectToDb } from './db/mongo.js'
import dotenv from 'dotenv'

dotenv.config()

const port = process.env.PORT || 3000

async function start () {
  await connectToDb()

  app.listen(port, () => {
    console.log(`API running at http://localhost:${port}`)
  })
}

start().catch(error => {
  console.error('Unable to start server:', error)
  process.exit(1)
})
