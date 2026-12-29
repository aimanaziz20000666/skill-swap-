import { Router } from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { requireAuth, signToken } from '../auth.js'
import { cleanSkills } from '../skills.js'

const router = Router()
const me = (user) => ({ ...user.toPublic(), email: user.email })

function profileFields(body) {
  return {
    name: String(body.name ?? '').trim(),
    department: String(body.department ?? '').trim(),
    semester: Number(body.semester) || 1,
    bio: String(body.bio ?? '').trim(),
    availability: String(body.availability ?? '').trim(),
    teaches: cleanSkills(body.teaches),
    learns: cleanSkills(body.learns),
  }
}

function profileError({ name, teaches, learns }) {
  if (!name) return 'Please enter your name.'
  if (!teaches.length) return 'Add at least one skill you can teach.'
  if (!learns.length) return 'Add at least one skill you want to learn.'
  const both = teaches.find((s) => learns.some((l) => l.toLowerCase() === s.toLowerCase()))
  if (both) return `"${both}" is in both lists. Keep it in one.`
}

router.post('/signup', async (req, res) => {
  const fields = profileFields(req.body)
  const email = String(req.body.email ?? '').trim().toLowerCase()
  const password = String(req.body.password ?? '')

  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email.' })
  if (password.length < 6) return res.status(400).json({ error: 'Password needs at least 6 characters.' })
  const error = profileError(fields)
  if (error) return res.status(400).json({ error })
  if (await User.exists({ email })) return res.status(409).json({ error: 'This email already has an account. Try logging in.' })

  const user = await User.create({ ...fields, email, password: await bcrypt.hash(password, 10) })
  res.status(201).json({ token: signToken(user), user: me(user) })
})

router.post('/login', async (req, res) => {
  const email = String(req.body.email ?? '').trim().toLowerCase()
  const user = await User.findOne({ email }).select('+password')
  const ok = user && (await bcrypt.compare(String(req.body.password ?? ''), user.password))
  if (!ok) return res.status(401).json({ error: 'Email or password is wrong.' })
  res.json({ token: signToken(user), user: me(user) })
})

router.get('/me', requireAuth, (req, res) => res.json({ user: me(req.user) }))

router.put('/me', requireAuth, async (req, res) => {
  const fields = profileFields(req.body)
  const error = profileError(fields)
  if (error) return res.status(400).json({ error })
  req.user.set(fields)
  await req.user.save()
  res.json({ user: me(req.user) })
})

export default router
