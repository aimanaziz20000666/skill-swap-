import { Router } from 'express'
import User from '../models/User.js'
import Swap from '../models/Swap.js'
import { requireAuth } from '../auth.js'
import { CATALOGUE } from '../skills.js'

const router = Router()
router.use(requireAuth)

const common = (a, b) => {
  const set = new Set(b.map((s) => s.toLowerCase()))
  return a.filter((s) => set.has(s.toLowerCase()))
}

// The matching logic: a "perfect" match is when each student can teach the other something.
function withMatch(me, other, swaps) {
  const canTeachMe = common(other.teaches, me.learns)
  const canLearnFromMe = common(me.teaches, other.learns)
  const perfect = canTeachMe.length > 0 && canLearnFromMe.length > 0
  const swap = swaps.find((s) => s.from.equals(other._id) || s.to.equals(other._id))
  return {
    ...other.toPublic(),
    match: {
      canTeachMe,
      canLearnFromMe,
      perfect,
      score: (perfect ? 100 : 0) + canTeachMe.length * 10 + canLearnFromMe.length * 5,
    },
    swap: swap ? { id: String(swap._id), status: swap.status, sentByMe: swap.from.equals(me._id) } : null,
  }
}

const openSwaps = (me) =>
  Swap.find({ status: { $in: ['pending', 'accepted'] }, $or: [{ from: me._id }, { to: me._id }] })

// GET /api/students?q=python&category=Coding
router.get('/', async (req, res) => {
  const filter = { _id: { $ne: req.user._id } }
  const and = []

  const q = String(req.query.q ?? '').trim().slice(0, 60)
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    and.push({ $or: [{ name: rx }, { teaches: rx }] })
  }
  const category = String(req.query.category ?? '')
  if (Object.hasOwn(CATALOGUE, category)) {
    if (category === 'Other') {
      // Custom skills are not in the catalogue, so "Other" = anything outside the named categories.
      const named = Object.entries(CATALOGUE).flatMap(([name, skills]) => (name === 'Other' ? [] : skills))
      and.push({ teaches: { $elemMatch: { $nin: named } } })
    } else and.push({ teaches: { $in: CATALOGUE[category] } })
  }
  if (and.length) filter.$and = and

  const [users, swaps] = await Promise.all([User.find(filter).limit(200), openSwaps(req.user)])
  const students = users
    .map((u) => withMatch(req.user, u, swaps))
    .sort((a, b) => b.match.score - a.match.score || a.name.localeCompare(b.name))
  res.json({ students })
})

router.get('/:id', async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) return res.status(404).json({ error: 'Student not found.' })
  res.json({ student: withMatch(req.user, user, await openSwaps(req.user)) })
})

export default router
