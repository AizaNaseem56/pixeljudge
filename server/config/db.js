import mongoose from 'mongoose'

// Connects to MongoDB using the address in the .env file.
// Local MongoDB (Compass): mongodb://127.0.0.1:27017/pixeljudge
export async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixeljudge'
  await mongoose.connect(uri)
  console.log(`MongoDB connected: ${mongoose.connection.name}`)
}
