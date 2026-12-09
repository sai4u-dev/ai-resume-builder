import { getCollections } from '../../server/db.js'
import { signToken, verifyPassword, publicUser } from '../../server/auth.js'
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

  let email = ''
  try {
    const body = getBody(req)
    if (!isEmail(body.email)) throw new ApiError(422, 'A valid email is required')
    email = body.email.trim().toLowerCase()
    const password = requireString(body.password, 'Password', { min: 1, max: 128 })

    const { users } = await getCollections()
    const user = await users.findOne({ email })
    if (!user) throw new ApiError(401, 'Invalid email or password')

    const valid = await verifyPassword(password, user.passwordHash)
    if (!valid) throw new ApiError(401, 'Invalid email or password')

    await users.updateOne(
      { _id: user._id },
      { $set: { lastLoginAt: new Date(), updatedAt: new Date() } },
    )
    await logActivity({
      userId: user._id,
      type: 'auth',
      action: 'user.login',
      req,
      details: { email: user.email },
    })

    sendJson(res, 200, {
      data: {
        token: signToken(user),
        user: publicUser(user),
      },
    })
  } catch (error) {
    await logActivity({
      type: 'auth',
      action: 'user.login_failed',
      req,
      level: 'warn',
      details: { email, message: error?.message || 'Login failed' },
    })
    sendError(res, error)
  }
}
