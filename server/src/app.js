import express from 'express'
import mongoose from 'mongoose'
import { CATALOGUE } from './skills.js'
import authRoutes from './routes/auth.js'
import studentRoutes from './routes/students.js'
import swapRoutes from './routes/swaps.js'

// The API itself. Used by index.js (local) and by vercel.js (Vercel).
const app = express()
app.use(express.json({ limit: '50kb' }))
app.use((req, res, next) => {
  req.body ??= {}
  next()
})

app.get('/api/skills', (req, res) => res.json({ catalogue: CATALOGUE }))
app.use('/api/auth', authRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/swaps', swapRoutes)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }))

app.use((err, req, res, next) => {
  if (err instanceof mongoose.Error.CastError) return res.status(404).json({ error: 'Not found.' })
  if (err instanceof mongoose.Error.ValidationError)
    return res.status(400).json({ error: Object.values(err.errors)[0].message })
  if (err.code === 11000) return res.status(409).json({ error: 'This email already has an account.' })
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: 'Bad request.' })
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

export default app
