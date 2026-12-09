import { ObjectId } from 'mongodb'
import { ApiError } from './http.js'

const MAX_DATA_BYTES = 1_500_000

function normalizeTitle(title) {
  if (typeof title !== 'string' || !title.trim()) return 'Untitled resume'
  const value = title.trim()
  if (value.length > 120) throw new ApiError(422, 'Title must be at most 120 characters')
  return value
}

function normalizeTemplateId(templateId) {
  if (typeof templateId !== 'string' || !templateId.trim()) return 'fresher'
  const value = templateId.trim()
  if (value.length > 60) throw new ApiError(422, 'Template id is invalid')
  return value
}

function normalizeData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new ApiError(422, 'Resume data must be an object')
  }
  if (JSON.stringify(data).length > MAX_DATA_BYTES) {
    throw new ApiError(413, 'Resume data is too large')
  }
  return data
}

export function normalizeResume(body, { partial = false } = {}) {
  const out = {}
  const has = (key) => body && body[key] !== undefined

  if (has('title')) out.title = normalizeTitle(body.title)
  if (has('templateId')) out.templateId = normalizeTemplateId(body.templateId)
  if (has('data')) out.data = normalizeData(body.data)

  if (!partial) {
    if (!has('title')) out.title = 'Untitled resume'
    if (!has('templateId')) out.templateId = 'fresher'
    if (!has('data')) out.data = {}
  }

  if (Object.keys(out).length === 0) {
    throw new ApiError(422, 'No resume fields provided')
  }

  return out
}

export function serializeResume(doc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    templateId: doc.templateId,
    data: doc.data,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  }
}

export function toObjectId(value) {
  try {
    return new ObjectId(value)
  } catch {
    throw new ApiError(400, 'Invalid id')
  }
}
