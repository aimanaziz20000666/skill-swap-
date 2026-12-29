import 'dotenv/config'
import mongoose from 'mongoose'
import { connectDB } from './db.js'
import { seedDemo, DEMO_PASSWORD } from './demoData.js'

if (!process.env.MONGODB_URI?.trim()) {
  console.error('Add your Atlas connection string to MONGODB_URI in server/.env first.')
  process.exit(1)
}
await connectDB()
console.log(`Added ${await seedDemo()} demo students. Login: ayesha@demo.college / ${DEMO_PASSWORD}`)
await mongoose.disconnect()
