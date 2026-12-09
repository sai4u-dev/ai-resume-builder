import { getCollections } from '../../server/db.js'
import { requireAuth } from '../../server/auth.js'
import { normalizeResume, serializeResume, toObjectId } from '../../server/resume.js'
import { logActivity } from '../../server/activity.js'
import { assertMethod, getBody, handleOptions, sendError, sendJson } from '../../server/http.js'

export default async function handler(req, res) {
  if (handleOptions(req, res)) return
  if (!assertMethod(req, res, ['GET', 'POST'])) return

  try {
    const payload = requireAuth(req)
    const userId = toObjectId(payload.sub)
    const { resumes } = await getCollections()

    if (req.method === 'GET') {
      const docs = await resumes.find({ userId }).sort({ updatedAt: -1 }).limit(100).toArray()
      await logActivity({
        userId,
        type: 'resume',
        action: 'resume.listed',
        req,
        details: { count: docs.length },
      })
      return sendJson(res, 200, { data: { resumes: docs.map(serializeResume) } })
    }

    const input = normalizeResume(getBody(req))
    const now = new Date()
    const doc = {
      ...input,
      userId,
      createdAt: now,
      updatedAt: now,
    }
    const { insertedId } = await resumes.insertOne(doc)
    await logActivity({
      userId,
      type: 'resume',
      action: 'resume.created',
      req,
      details: { resumeId: insertedId.toString(), templateId: doc.templateId, title: doc.title },
    })
    return sendJson(res, 201, {
      data: { resume: serializeResume({ ...doc, _id: insertedId }) },
    })
  } catch (error) {
    sendError(res, error)
  }
}
