import crypto from 'node:crypto'

const PREFIX = 'enc:'
const ALGO = 'aes-256-gcm'
const IV_LEN = 12

function deriveKey(secret) {
  return crypto.createHash('sha256').update(secret).digest()
}

export function encryptSecret(plaintext, secretKey) {
  if (!plaintext?.trim()) {
    throw new Error('请提供要加密的 Key')
  }
  if (!secretKey?.trim()) {
    throw new Error('请提供 SECRET_KEY')
  }

  const iv = crypto.randomBytes(IV_LEN)
  const cipher = crypto.createCipheriv(ALGO, deriveKey(secretKey), iv)
  const encrypted = Buffer.concat([
    cipher.update(plaintext, 'utf8'),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()

  return `${PREFIX}${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`
}

export function decryptSecret(value) {
  if (!value) return value
  if (!value.startsWith(PREFIX)) return value

  const secretKey = process.env.SECRET_KEY
  if (!secretKey) {
    throw new Error('检测到加密 Key，请在 .env 中配置 SECRET_KEY')
  }

  const parts = value.slice(PREFIX.length).split('.')
  if (parts.length !== 3) {
    throw new Error('加密 Key 格式无效')
  }

  const [ivB64, tagB64, dataB64] = parts
  const iv = Buffer.from(ivB64, 'base64url')
  const tag = Buffer.from(tagB64, 'base64url')
  const data = Buffer.from(dataB64, 'base64url')

  const decipher = crypto.createDecipheriv(ALGO, deriveKey(secretKey), iv)
  decipher.setAuthTag(tag)
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()])
  return decrypted.toString('utf8')
}

export function generateSecretKey() {
  return crypto.randomBytes(32).toString('hex')
}
