import mongoose from 'mongoose'

let connecting = null

// Connects on first use and reuses the connection afterwards,
// so each Vercel function instance opens only one.
export async function connectDB() {
  if (mongoose.connection.readyState === 1) return
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set')

  connecting ??= mongoose
    .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    .finally(() => {
      connecting = null
    })

  await connecting
}
