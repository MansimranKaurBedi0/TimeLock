import mongoose from 'mongoose'

// one letter inside a capsule (images will be added later)
const capsuleItemSchema = new mongoose.Schema(
  {
    capsule: { type: mongoose.Schema.Types.ObjectId, ref: 'Capsule', required: true },
    type: { type: String, enum: ['letter'], default: 'letter' },
    text: { type: String, required: true }, // encrypted
  },
  { timestamps: true },
)

const CapsuleItem = mongoose.model('CapsuleItem', capsuleItemSchema)

export default CapsuleItem
