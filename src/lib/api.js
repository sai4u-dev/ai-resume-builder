import { env } from '../config/env'
import { getStorageItem, removeStorageItem, setStorageItem } from '../utils/storage'

const TOKEN_KEY = 'resumeai-token'

export function getToken() {
  return getStorageItem(TOKEN_KEY)
}

export function setToken(token) {
  return setStorageItem(TOKEN_KEY, token)
}

export function clearToken() {
  return removeStorageItem(TOKEN_KEY)
}

async function parsePayload(response) {
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      return await response.json()
    } catch {
      return null
    }
  }
  return null
}

async function request(path, { method = 'GET', body, token } = {}) {
  const authToken = token || getToken()
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (authToken) headers.Authorization = `Bearer ${authToken}`

  let response
  try {
    response = await fetch(`${env.apiBase}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    const error = new Error('Network error. Please check your connection and try again.')
    error.status = 0
    throw error
  }

  const payload = await parsePayload(response)

  if (!response.ok) {
    const error = new Error(payload?.error || `Request failed (${response.status})`)
    error.status = response.status
    error.details = payload?.details
    throw error
  }

  return payload?.data ?? payload
}

export const api = {
  register: (body) => request('/api/auth/register', { method: 'POST', body }),
  login: (body) => request('/api/auth/login', { method: 'POST', body }),
  me: () => request('/api/auth/me'),

  listResumes: () => request('/api/resumes'),
  createResume: (body) => request('/api/resumes', { method: 'POST', body }),
  getResume: (id) => request(`/api/resumes/${encodeURIComponent(id)}`),
  updateResume: (id, body) =>
    request(`/api/resumes/${encodeURIComponent(id)}`, { method: 'PUT', body }),
  deleteResume: (id) => request(`/api/resumes/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  enhance: (body) => request('/api/enhance', { method: 'POST', body }),

  logActivity: (body) => request('/api/activity', { method: 'POST', body }),
  listActivity: (limit = 50) => request(`/api/activity?limit=${encodeURIComponent(String(limit))}`),
}
