import { getCollections } from './db.js'

const MAX_DETAILS_BYTES = 8000

function safeDetails(details) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) return {}
  try {
    const json = JSON.stringify(details)
    if (json.length <= MAX_DETAILS_BYTES) return details
    return { truncated: true }
  } catch {
    return {}
  }
}

export function getClientIp(req) {
  const forwarded = req?.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().slice(0, 100)
  }
  const realIp = req?.headers?.['x-real-ip']
  if (typeof realIp === 'string') return realIp.slice(0, 100)
  return req?.socket?.remoteAddress || ''
}

export function getUserAgent(req) {
  const ua = req?.headers?.['user-agent']
  return typeof ua === 'string' ? ua.slice(0, 300) : ''
}

export async function logActivity({
  userId = null,
  type = 'event',
  action,
  details = {},
  req = null,
  level = 'info',
}) {
  if (!action) return null

  try {
    const { activityLogs } = await getCollections()
    const doc = {
      userId: userId || null,
      type,
      action: String(action).slice(0, 120),
      level,
      details: safeDetails(details),
      ip: req ? getClientIp(req) : '',
      userAgent: req ? getUserAgent(req) : '',
      path: req?.url ? String(req.url).slice(0, 300) : '',
      method: req?.method || '',
      createdAt: new Date(),
    }

    const result = await activityLogs.insertOne(doc)
    return result.insertedId
  } catch (error) {
    console.error('[activity] failed to log activity:', action, error?.message || error)
    return null
  }
}
