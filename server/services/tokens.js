import { createHash, randomBytes } from 'node:crypto'

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

// The token goes into an email link; only its hash is saved in the database.
export function createToken(validForMs) {
  const token = randomBytes(32).toString('base64url')
  return { token, hash: hashToken(token), expires: new Date(Date.now() + validForMs) }
}
