// Netlify supplies URL at build time and to functions. Never infer a trusted
// origin from Host, Origin or forwarding headers on a public request.
const productionOrigins = new Set([
  'https://www.olyss.ai',
  'https://olyss.ai',
  'https://olyss.netlify.app',
])

function resolveOrigin() {
  const explicit = process.env.SITE_ORIGIN?.trim()
  const value = explicit || process.env.URL?.trim()
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return undefined
    if (!explicit) return productionOrigins.has(url.origin) ? url.origin : undefined
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
    if (url.protocol === 'https:' || (local && url.protocol === 'http:')) return url.origin
  } catch {
    // An invalid explicit origin must fail closed.
  }
  return undefined
}

export const siteOrigin = resolveOrigin()
