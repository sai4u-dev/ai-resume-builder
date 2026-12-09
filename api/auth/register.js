import { getCollections } from '../../server/db.js'
import { hashPassword, signToken, publicUser } from '../../server/auth.js'
import { logActivity } from '../../server/activity.js'
import {
  ApiError,
  assertMethod,
  getBody,
  handleOptions,
  isEmail,
  requireString,
  sendError,
  sendJson,
} from '../../server/http.js'

export default async function handler(req, res) {
  if (handleOptions(req, res)) return
  if (!assertMethod(req, res, ['POST'])) return

  try {
    const body = getBody(req)
    const name = requireString(body.name, 'Name', { min: 1, max: 80 })
    if (!isEmail(body.email)) throw new ApiError(422, 'A valid email is required')
    const email = body.email.trim().toLowerCase()
    const password = requireString(body.password, 'Password', { min: 8, max: 128 })

    const { users } = await getCollections()
    const existing = await users.findOne({ email })
    if (existing) throw new ApiError(409, 'An account with this email already exists')

    const now = new Date()
    const doc = {
      name,
      email,
      passwordHash: await hashPassword(password),
      createdAt: now,
      updatedAt: now,
      lastLoginAt: now,
    }

    let insertedId
    try {
      const result = await users.insertOne(doc)
      insertedId = result.insertedId
    } catch (error) {
      if (error?.code === 11000) {
        throw new ApiError(409, 'An account with this email already exists')
      }
      throw error
    }

    const user = { ...doc, _id: insertedId }
    await logActivity({
      userId: user._id,
      type: 'auth',
      action: 'user.registered',
      req,
      details: { email: user.email },
    })

    sendJson(res, 201, {
      data: {
        token: signToken(user),
        user: publicUser(user),
      },
    })
  } catch (error) {
    await logActivity({
      type: 'auth',
      action: 'user.register_failed',
      req,
      level: 'warn',
      details: { message: error?.message || 'Register failed' },
    })
    sendError(res, error)
  }
}
