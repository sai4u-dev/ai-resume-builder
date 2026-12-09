export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function setCors(res) {
  const origin = process.env.CORS_ORIGIN || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Vary', 'Origin')
}

export function handleOptions(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return true
  }
  return false
}

export function sendJson(res, status, payload) {
  setCors(res)
  res.status(status).json(payload)
}

export function sendError(res, error) {
  if (error instanceof ApiError) {
    return sendJson(res, error.status, { error: error.message, details: error.details })
  }
  console.error('[api] unhandled error:', error)
  return sendJson(res, 500, { error: 'Internal server error' })
}

export function getRequestMeta(req) {
  return {
    method: req?.method || '',
    path: req?.url || '',
    userAgent:
      typeof req?.headers?.['user-agent'] === 'string'
        ? req.headers['user-agent'].slice(0, 300)
        : '',
  }
}

function parseBody(req) {
  if (Buffer.isBuffer(req.body)) {
    try {
      return JSON.parse(req.body.toString('utf8'))
    } catch {
      throw new ApiError(400, 'Request body must be valid JSON')
    }
  }
  if (req.body && typeof req.body === 'object') return req.body
  if (typeof req.body === 'string' && req.body.length) {
    try {
      return JSON.parse(req.body)
    } catch {
      throw new ApiError(400, 'Request body must be valid JSON')
    }
  }
  return {}
}

export function getBody(req) {
  return parseBody(req)
}

export function rejectMethod(req, res, allowed) {
  setCors(res)
  res.setHeader('Allow', allowed.join(', '))
  sendJson(res, 405, { error: `Method ${req.method} not allowed` })
}

export function assertMethod(req, res, allowed) {
  if (!allowed.includes(req.method)) {
    rejectMethod(req, res, allowed)
    return false
  }
  return true
}

export function requireString(value, field, { min = 1, max = 500 } = {}) {
  if (typeof value !== 'string') throw new ApiError(422, `${field} is required`)
  const trimmed = value.trim()
  if (trimmed.length < min) throw new ApiError(422, `${field} must be at least ${min} characters`)
  if (trimmed.length > max) throw new ApiError(422, `${field} must be at most ${max} characters`)
  return trimmed
}

export function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
