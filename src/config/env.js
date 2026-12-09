const rawApiBase = import.meta.env.VITE_API_BASE || ''

export const env = {
  apiBase: rawApiBase.replace(/\/$/, ''),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
}

export function assertClientEnv() {
  // The app can run in local-only mode without a backend.
  // VITE_API_BASE is optional; when empty, API calls use same-origin paths.
  return env
}
