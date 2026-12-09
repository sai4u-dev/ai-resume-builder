import { ObjectId } from 'mongodb'
import { getCollections } from '../../server/db.js'
import { publicUser, requireAuth } from '../../server/auth.js'
import { logActivity } from '../../server/activity.js'
import { ApiError, assertMethod, handleOptions, sendError, sendJson } from '../../server/http.js'

export default async function handler(req, res) {
  if (handleOptions(req, res)) return
  if (!assertMethod(req, res, ['GET'])) return

  try {
    const payload = requireAuth(req)
    let userId
    try {
      userId = new ObjectId(payload.sub)
    } catch {
      throw new ApiError(401, 'Invalid token subject')
    }

    const { users } = await getCollections()
    const user = await users.findOne({ _id: userId })
    if (!user) throw new ApiError(404, 'User not found')

    await logActivity({
      userId,
      type: 'auth',
      action: 'user.me_viewed',
      req,
      details: { email: user.email },
    })

    sendJson(res, 200, { data: { user: publicUser(user) } })
  } catch (error) {
    sendError(res, error)
  }
}
