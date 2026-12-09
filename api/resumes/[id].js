import { getCollections } from '../../server/db.js'
import { requireAuth } from '../../server/auth.js'
import { normalizeResume, serializeResume, toObjectId } from '../../server/resume.js'
import { logActivity } from '../../server/activity.js'
import { assertMethod, getBody, handleOptions, sendError, sendJson } from '../../server/http.js'

export default async function handler(req, res) {
  if (handleOptions(req, res)) return
  if (!assertMethod(req, res, ['GET', 'PUT', 'PATCH', 'DELETE'])) return

  try {
    const payload = requireAuth(req)
    const userId = toObjectId(payload.sub)
    const id = toObjectId(req.query?.id)
    const { resumes } = await getCollections()
    const filter = { _id: id, userId }

    if (req.method === 'GET') {
      const doc = await resumes.findOne(filter)
      if (!doc) return sendJson(res, 404, { error: 'Resume not found' })
      await logActivity({
        userId,
        type: 'resume',
        action: 'resume.viewed',
        req,
        details: { resumeId: id.toString() },
      })
      return sendJson(res, 200, { data: { resume: serializeResume(doc) } })
    }

    if (req.method === 'DELETE') {
      const result = await resumes.deleteOne(filter)
      if (!result.deletedCount) return sendJson(res, 404, { error: 'Resume not found' })
      await logActivity({
        userId,
        type: 'resume',
        action: 'resume.deleted',
        req,
        details: { resumeId: id.toString() },
      })
      return sendJson(res, 200, { data: { deleted: true } })
    }

    const input = normalizeResume(getBody(req), { partial: true })
    const result = await resumes.findOneAndUpdate(
      filter,
      { $set: { ...input, updatedAt: new Date() } },
      { returnDocument: 'after' },
    )
    if (!result) return sendJson(res, 404, { error: 'Resume not found' })
    await logActivity({
      userId,
      type: 'resume',
      action: 'resume.updated',
      req,
      details: { resumeId: id.toString(), fields: Object.keys(input) },
    })
    return sendJson(res, 200, { data: { resume: serializeResume(result) } })
  } catch (error) {
    sendError(res, error)
  }
}
