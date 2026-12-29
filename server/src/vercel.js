// Vercel handler: connects to MongoDB once, then passes the request to the Express app.
import mongoose from 'mongoose'
import app from './app.js'

let connecting // reused while this function instance stays warm

export default async function handler(req, res) {
  try {
    if (!process.env.MONGODB_URI || !process.env.JWT_SECRET) throw new Error('MONGODB_URI or JWT_SECRET is not set')
    if (mongoose.connection.readyState !== 1) {
      connecting ??= mongoose
        .connect(process.env.MONGODB_URI.trim(), { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
        .finally(() => (connecting = undefined))
      await connecting
    }
  } catch (err) {
    console.error('Database connection failed:', err.message)
    res.statusCode = 503
    res.setHeader('Content-Type', 'application/json')
    return res.end(JSON.stringify({ error: 'The database is not reachable right now.' }))
  }
  return app(req, res)
}
