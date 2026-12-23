import crypto from 'crypto'

// Letters are locked with ENCRYPTION_KEY before saving in the database.
// Without the same key, nobody can read them.

export const encrypt = (text) => {
  // a new random value every time, so the same letter never looks the same twice
  const iv = crypto.randomBytes(12).toString('hex')

  const cipher = crypto.createCipheriv('aes-256-gcm', process.env.ENCRYPTION_KEY, iv)
  const encrypted = cipher.update(text, 'utf8', 'hex') + cipher.final('hex')

  // the tag helps us find out if someone changed the saved text
  const tag = cipher.getAuthTag().toString('hex')

  // save all three together, we need them to decrypt
  return iv + ':' + tag + ':' + encrypted
}

export const decrypt = (savedText) => {
  const [iv, tag, encrypted] = savedText.split(':')

  const decipher = crypto.createDecipheriv('aes-256-gcm', process.env.ENCRYPTION_KEY, iv)
  decipher.setAuthTag(tag, 'hex')

  return decipher.update(encrypted, 'hex', 'utf8') + decipher.final('utf8')
}
