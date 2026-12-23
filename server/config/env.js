const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)

// Reads a setting that the app cannot run safely without.
function required(name) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set. See .env.example.`)
  return value
}

export function getJwtSecret() {
  const secret = required('JWT_SECRET')
  if (secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters')
  return secret
}

// The address used in email links. It is never taken from the request,
// because a forged Host header could then point reset links at another site.
export function getAppUrl() {
  const url = isProduction ? required('APP_URL') : process.env.APP_URL || 'http://localhost:5173'
  return url.replace(/\/$/, '')
}

export { isProduction }
