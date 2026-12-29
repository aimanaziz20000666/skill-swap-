import mongoose from 'mongoose'

// Returns true when running on the temporary in-memory database.
export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim()
  if (uri) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 })
    console.log(`MongoDB connected (database: ${mongoose.connection.name})`)
    return false
  }
  console.log('MONGODB_URI is empty: starting a temporary in-memory database (data is lost on restart)...')
  const { MongoMemoryServer } = await import('mongodb-memory-server')
  const mem = await MongoMemoryServer.create()
  await mongoose.connect(mem.getUri('skillswap'))
  return true
}
