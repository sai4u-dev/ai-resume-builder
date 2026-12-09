import { api, getToken } from './api'
import { getStorageItem, setStorageItem } from '../utils/storage'

const SESSION_KEY = 'resumeai-session-id'

function getSessionId() {
  const existing = getStorageItem(SESSION_KEY)
  if (existing) return existing
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `s_${Date.now()}_${Math.random().toString(16).slice(2)}`
  setStorageItem(SESSION_KEY, id)
  return id
}

export async function trackActivity(action, details = {}, type = 'client') {
  if (!action) return
  const token = getToken()
  if (!token) return

  try {
    await api.logActivity({
      action,
      type,
      details: {
        ...details,
        sessionId: getSessionId(),
        path: typeof window !== 'undefined' ? window.location.pathname : '',
        ts: new Date().toISOString(),
      },
    })
  } catch {
    // Activity logging should never break the user flow.
  }
}
