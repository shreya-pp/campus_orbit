import mongoose from 'mongoose'

export default async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim()
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add your MongoDB connection string to server/.env.')
  }

  if (!/^mongodb(?:\+srv)?:\/\//i.test(uri)) {
    throw new Error('MONGODB_URI must start with mongodb:// or mongodb+srv://.')
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })
    console.log('MongoDB connected successfully.')
  } catch (error) {
    const details = `${error?.name ?? ''} ${error?.code ?? ''} ${error?.message ?? ''}`
    let message = 'MongoDB connection failed. Check that the Atlas cluster is available, your IP is allowed in Network Access, and port 27017 is reachable.'

    if (/querySrv|ECONNREFUSED/i.test(details)) {
      message = 'MongoDB DNS SRV lookup failed. Node.js could not reach its configured DNS resolver. Check the Windows DNS resolver used by Node; this app does not override system DNS.'
    } else if (/authentication failed|code 18/i.test(details)) {
      message = 'MongoDB authentication failed. Verify the Atlas database username and password; URL-encode special characters in each credential separately.'
    } else if (/MongoParseError|Invalid connection string|Invalid scheme/i.test(details)) {
      message = 'MONGODB_URI is not a valid MongoDB connection string. Use the Atlas-provided mongodb+srv:// URI or a mongodb:// URI.'
    }

    throw new Error(message)
  }
}
