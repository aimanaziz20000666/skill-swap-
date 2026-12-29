import mongoose from 'mongoose'

const ref = { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true }

export default mongoose.model(
  'Swap',
  new mongoose.Schema(
    {
      from: ref,
      to: ref,
      offer: { type: String, default: '' }, // skill the sender will teach
      want: { type: String, required: true }, // skill the sender wants to learn
      note: { type: String, default: '', maxlength: 300 },
      status: { type: String, enum: ['pending', 'accepted', 'declined', 'cancelled'], default: 'pending' },
    },
    { timestamps: true },
  ),
)
