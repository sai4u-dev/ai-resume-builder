import { MongoClient } from 'mongodb'
import { ApiError } from './http.js'

const DEFAULT_DB = 'resumeai'

let clientPromise
let indexesPromise

function getUri() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new ApiError(500, 'MONGODB_URI is not configured')
  return uri
}

async function getClient() {
  if (!clientPromise) {
    const client = new MongoClient(getUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    })
    clientPromise = client.connect().catch((error) => {
      clientPromise = undefined
      throw error
    })
  }
  return clientPromise
}

export async function getDb() {
  const client = await getClient()
  return client.db(process.env.MONGODB_DB || DEFAULT_DB)
}

export async function getCollections() {
  const db = await getDb()
  if (!indexesPromise) {
    indexesPromise = Promise.all([
      db.collection('users').createIndex({ email: 1 }, { unique: true }),
      db.collection('resumes').createIndex({ userId: 1, updatedAt: -1 }),
      db.collection('activityLogs').createIndex({ userId: 1, createdAt: -1 }),
      db.collection('activityLogs').createIndex({ action: 1, createdAt: -1 }),
      db.collection('activityLogs').createIndex({ createdAt: -1 }),
    ]).catch((error) => {
      indexesPromise = undefined
      throw error
    })
  }
  await indexesPromise
  return {
    users: db.collection('users'),
    resumes: db.collection('resumes'),
    activityLogs: db.collection('activityLogs'),
  }
}
