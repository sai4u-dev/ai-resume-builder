import { optionalAuth } from '../../server/auth.js'
import { logActivity } from '../../server/activity.js'
import { getCollections } from '../../server/db.js'
import {
  ApiError,
  assertMethod,
  getBody,
  handleOptions,
  sendError,
  sendJson,
} from '../../server/http.js'
import { toObjectId } from '../../server/resume.js'

function clampLimit(value, fallback = 50) {
  const n = Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.max(1, Math.min(200, Math.floor(n)))
}

function getUserId(req) {
  const payload = optionalAuth(req)
  if (!payload?.sub) return null
  try {
    return toObjectId(payload.sub)
  } catch {
    return null
  }
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return
  if (!assertMethod(req, res, ['GET', 'POST'])) return

  try {
    const userId = getUserId(req)

    if (req.method === 'POST') {
      const body = getBody(req)
      const action = typeof body.action === 'string' ? body.action.trim() : ''
      if (!action) throw new ApiError(422, 'action is required')

      const type =
        typeof body.type === 'string' && body.type.trim() ? body.type.trim().slice(0, 40) : 'client'
      const details =
        body.details && typeof body.details === 'object' && !Array.isArray(body.details)
          ? body.details
          : {}

      await logActivity({
        userId,
        type,
        action,
        details,
        req,
      })

      return sendJson(res, 201, { data: { logged: true } })
    }

    if (!userId) throw new ApiError(401, 'Authentication required')

    const { activityLogs } = await getCollections()
    const limit = clampLimit(req.query?.limit, 50)
    const docs = await activityLogs.find({ userId }).sort({ createdAt: -1 }).limit(limit).toArray()

    return sendJson(res, 200, {
      data: {
        logs: docs.map((doc) => ({
          id: doc._id.toString(),
          type: doc.type,
          action: doc.action,
          level: doc.level || 'info',
          details: doc.details || {},
          createdAt: doc.createdAt,
        })),
      },
    })
  } catch (error) {
    sendError(res, error)
  }
}
