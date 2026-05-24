import './env.js'
import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateCopy, getHealthPayload } from './handlers.js'
import { getAiConfig } from './ai.js'
import { getProxyStatus } from './fetch.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const distDir = resolve(rootDir, 'dist')
const hasDist = existsSync(distDir)

const app = express()
const PORT = Number(process.env.PORT) || 8080

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json(getHealthPayload())
})

app.post('/api/generate', async (req, res) => {
  const { status, body } = await generateCopy(req.body)
  res.status(status).json(body)
})

if (hasDist) {
  app.use(express.static(distDir, { index: false }))
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(resolve(distDir, 'index.html'))
  })
}

app.listen(PORT, () => {
  const config = getAiConfig()
  const keyStatus = config.apiKey
    ? `已配置 (${config.apiKey.slice(0, 6)}...)`
    : '未配置'
  console.log(`服务已启动: http://localhost:${PORT}`)
  console.log(hasDist ? '模式: 生产（前端 + API 一体）' : '模式: 仅 API')
  console.log(`AI provider: ${config.provider}${config.useMock ? ' (mock)' : ''}`)
  console.log(`API Key: ${keyStatus}`)
  console.log(`Proxy: ${getProxyStatus()}`)
})
