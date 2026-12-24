import mongoose from 'mongoose'

const capsuleSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    unlockType: { type: String, enum: ['goal', 'time', 'code'], required: true },

    goal: String, // only for goal capsules
    expectedMonths: Number, // only for goal capsules
    completionMessage: String, // how the user completed the goal, encrypted
    secretCode: String, // only for code capsules, hashed with bcrypt

    unlockAt: Date, // the capsule opens by itself on this date
    isUnlocked: { type: Boolean, default: false },
  },
  { timestamps: true },
)

const Capsule = mongoose.model('Capsule', capsuleSchema)

export default Capsule
