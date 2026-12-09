const hasStorage = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'

export function getStorageItem(key, fallback = null) {
  if (!hasStorage()) return fallback
  try {
    const value = window.localStorage.getItem(key)
    return value ?? fallback
  } catch {
    return fallback
  }
}

export function setStorageItem(key, value) {
  if (!hasStorage()) return false
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeStorageItem(key) {
  if (!hasStorage()) return false
  try {
    window.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function getStorageJSON(key, fallback = null) {
  const raw = getStorageItem(key)
  if (raw == null) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function setStorageJSON(key, value) {
  return setStorageItem(key, JSON.stringify(value))
}
