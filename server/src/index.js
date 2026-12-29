import 'dotenv/config'
import path from 'node:path'
import { existsSync } from 'node:fs'
import express from 'express'
import app from './app.js'
import { connectDB } from './db.js'
import { seedDemo } from './demoData.js'

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy server/.env.example to server/.env.')
  process.exit(1)
}

// After "npm run build" the same server also serves the website.
const dist = path.resolve(import.meta.dirname, '../../client/dist')
if (existsSync(dist)) {
  app.use(express.static(dist))
  app.get('/{*path}', (req, res) => res.sendFile(path.join(dist, 'index.html')))
}

try {
  if (await connectDB()) await seedDemo()
} catch (err) {
  console.error('Could not connect to MongoDB:', err.message)
  console.error('Check MONGODB_URI in server/.env and the Network Access list in Atlas.')
  process.exit(1)
}
const port = process.env.PORT || 5000
app.listen(port, () => console.log(`API ready on http://localhost:${port}`))
