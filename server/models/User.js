import mongoose from 'mongoose'

// Secrets use `select: false`, so a normal query never loads them.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    emailVerified: { type: Boolean, default: false },

    // Raising this number logs the user out everywhere (used after a password reset).
    sessionVersion: { type: Number, default: 0 },

    // One-time email links. Only a hash of each token is stored.
    verifyTokenHash: { type: String, select: false },
    verifyTokenExpires: { type: Date, select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true },
)

// The only user fields that are ever sent to the browser.
userSchema.methods.toPublic = function () {
  return { id: this.id, name: this.name, email: this.email, emailVerified: this.emailVerified }
}

export default mongoose.model('User', userSchema)
