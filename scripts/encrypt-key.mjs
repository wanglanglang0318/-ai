#!/usr/bin/env node
import { encryptSecret, generateSecretKey } from '../server/secrets.js'

const plainKey = process.argv[2]

if (!plainKey) {
  console.log(`
用法: npm run encrypt-key -- <你的API密钥>

示例:
  npm run encrypt-key -- sk-xxxxxxxx

说明:
  1. 生成 SECRET_KEY（主密钥，用于解密）
  2. 输出加密后的 Key，写入 .env 的 DASHSCOPE_API_KEY
  3. 明文 Key 不会出现在 .env 中
`)
  process.exit(1)
}

const secretKey = process.env.SECRET_KEY || generateSecretKey()
const encrypted = encryptSecret(plainKey, secretKey)

console.log('\n将以下内容写入 .env：\n')
console.log(`SECRET_KEY=${secretKey}`)
console.log(`DASHSCOPE_API_KEY=${encrypted}`)
console.log('\n注意: SECRET_KEY 和加密后的 Key 都不要提交到 Git。\n')
