import mongoose from 'mongoose'

const schema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false }, // bcrypt hash
    department: { type: String, default: '', maxlength: 60 },
    semester: { type: Number, default: 1, min: 1, max: 8 },
    bio: { type: String, default: '', maxlength: 300 },
    availability: { type: String, default: '', maxlength: 80 },
    teaches: [String],
    learns: [String],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
)

// What other students are allowed to see: no email, no password.
schema.methods.toPublic = function () {
  const { _id, name, department, semester, bio, availability, teaches, learns } = this
  return { id: String(_id), name, department, semester, bio, availability, teaches, learns }
}

export default mongoose.model('User', schema)
