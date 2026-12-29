import { Router } from 'express'
import User from '../models/User.js'
import Swap from '../models/Swap.js'
import Message from '../models/Message.js'
import { requireAuth } from '../auth.js'

const router = Router()
router.use(requireAuth)

const has = (list, skill) => list.some((s) => s.toLowerCase() === skill.toLowerCase())

// Shape a swap from the logged-in student's point of view.
function view(swap, me) {
  const sentByMe = swap.from._id.equals(me._id)
  return {
    id: String(swap._id),
    status: swap.status,
    note: swap.note,
    createdAt: swap.createdAt,
    sentByMe,
    partner: (sentByMe ? swap.to : swap.from).toPublic(),
    iTeach: sentByMe ? swap.offer : swap.want,
    iLearn: sentByMe ? swap.want : swap.offer,
  }
}

// Load a swap only if the logged-in student is part of it.
async function loadSwap(req, res, next) {
  const swap = await Swap.findById(req.params.id).populate('from to')
  const mine = swap && [swap.from, swap.to].some((u) => u?._id.equals(req.user._id))
  if (!mine || !swap.from || !swap.to) return res.status(404).json({ error: 'Swap not found.' })
  req.swap = swap
  next()
}

router.get('/', async (req, res) => {
  const swaps = await Swap.find({
    status: { $in: ['pending', 'accepted'] },
    $or: [{ from: req.user._id }, { to: req.user._id }],
  })
    .sort('-updatedAt')
    .populate('from to')
  res.json({ swaps: swaps.filter((s) => s.from && s.to).map((s) => view(s, req.user)) })
})

router.post('/', async (req, res) => {
  const to = await User.findById(String(req.body.to ?? ''))
  if (!to) return res.status(404).json({ error: 'Student not found.' })
  if (to._id.equals(req.user._id)) return res.status(400).json({ error: 'You cannot swap with yourself.' })

  const want = String(req.body.want ?? '')
  const offer = String(req.body.offer ?? '')
  if (!has(to.teaches, want)) return res.status(400).json({ error: 'Choose a skill they teach.' })
  if (!has(req.user.teaches, offer)) return res.status(400).json({ error: 'Choose a skill you can teach.' })

  const existing = await Swap.exists({
    status: { $in: ['pending', 'accepted'] },
    $or: [
      { from: req.user._id, to: to._id },
      { from: to._id, to: req.user._id },
    ],
  })
  if (existing) return res.status(409).json({ error: 'You already have an open swap with this student.' })

  const swap = await Swap.create({ from: req.user._id, to: to._id, want, offer, note: String(req.body.note ?? '').trim() })
  await swap.populate('from to')
  res.status(201).json({ swap: view(swap, req.user) })
})

router.get('/:id', loadSwap, (req, res) => res.json({ swap: view(req.swap, req.user) }))

// The receiver accepts or declines; the sender may cancel.
router.patch('/:id', loadSwap, async (req, res) => {
  const { swap } = req
  const sentByMe = swap.from._id.equals(req.user._id)
  const status = String(req.body.status ?? '')
  const allowed = sentByMe ? ['cancelled'] : ['accepted', 'declined']
  if (!allowed.includes(status)) return res.status(403).json({ error: 'You cannot do that to this request.' })
  if (swap.status !== 'pending') return res.status(409).json({ error: 'This request was already answered.' })
  swap.status = status
  await swap.save()
  res.json({ swap: view(swap, req.user) })
})

const messageView = (m, me) => ({ id: String(m._id), text: m.text, mine: m.sender.equals(me._id), at: m.createdAt })

router.get('/:id/messages', loadSwap, async (req, res) => {
  const messages = await Message.find({ swap: req.swap._id }).sort('createdAt')
  res.json({ messages: messages.map((m) => messageView(m, req.user)) })
})

router.post('/:id/messages', loadSwap, async (req, res) => {
  if (req.swap.status !== 'accepted') return res.status(403).json({ error: 'Chat opens once the swap is accepted.' })
  const text = String(req.body.text ?? '').trim()
  if (!text) return res.status(400).json({ error: 'Write a message first.' })
  const message = await Message.create({ swap: req.swap._id, sender: req.user._id, text })
  res.status(201).json({ message: messageView(message, req.user) })
})

export default router
