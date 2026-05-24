import './env.js'
import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildPrompt, normalizeResult } from './prompt.js'
import { buildMockResult, getAiConfig, PROVIDERS, proxyFetch } from './ai.js'
import { getProxyStatus } from './fetch.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')
const distDir = resolve(rootDir, 'dist')
const hasDist = existsSync(distDir)

const app = express()
const PORT = Number(process.env.PORT) || 8080

app.use(cors())
app.use(express.json())

function isNetworkError(error) {
  if (!(error instanceof Error)) return false

  const message = error.message
  if (
    message.includes('fetch failed') ||
    message.includes('Connect Timeout') ||
    message.includes('ECONNREFUSED') ||
    message.includes('ENOTFOUND')
  ) {
    return true
  }

  const cause = error.cause
  if (cause && typeof cause === 'object' && 'code' in cause) {
    const code = String(cause.code)
    return ['ECONNREFUSED', 'ENOTFOUND', 'UND_ERR_CONNECT_TIMEOUT', 'ETIMEDOUT'].includes(code)
  }

  return false
}

function withMeta(result, demo, message) {
  return {
    ...result,
    meta: { demo, message },
  }
}

async function callGoogleGemini(prompt) {
  const { apiKey, model } = getAiConfig()
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`

  const response = await proxyFetch(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          temperature: 0.8,
          responseMimeType: 'application/json',
        },
        systemInstruction: {
          parts: [{ text: '你是专业的短视频带货文案专家，只返回合法 JSON。' }],
        },
      }),
    },
    true,
  )

  const data = await response.json()

  if (!response.ok) {
    const message =
      data.error?.message || data.message || 'Google AI 服务调用失败'
    throw new Error(message)
  }

  const content = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!content) {
    throw new Error('AI 返回内容为空')
  }

  return normalizeResult(JSON.parse(content))
}

async function callOpenAiCompatible(prompt) {
  const { apiKey, baseUrl, model, useProxy } = getAiConfig()

  const response = await proxyFetch(
    `${baseUrl}/chat/completions`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.8,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: '你是专业的短视频带货文案专家，只返回合法 JSON。',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    },
    useProxy,
  )

  const data = await response.json()

  if (!response.ok) {
    const message = data.error?.message || data.message || 'AI 服务调用失败'
    throw new Error(message)
  }

  const content = data.choices?.[0]?.message?.content
  if (!content) {
    throw new Error('AI 返回内容为空')
  }

  return normalizeResult(JSON.parse(content))
}

async function callAi(prompt) {
  const { provider } = getAiConfig()

  if (provider === 'google') {
    return callGoogleGemini(prompt)
  }

  return callOpenAiCompatible(prompt)
}

app.get('/api/health', (_req, res) => {
  const config = getAiConfig()
  res.json({
    provider: config.provider,
    hasKey: Boolean(config.apiKey),
    useMock: config.useMock,
    proxy: getProxyStatus(),
  })
})

app.post('/api/generate', async (req, res) => {
  const { product, sellingPoints, audience, style } = req.body ?? {}

  if (!product?.trim()) {
    return res.status(400).json({ error: '请填写商品名称' })
  }

  if (!style?.trim()) {
    return res.status(400).json({ error: '请选择文案风格' })
  }

  const config = getAiConfig()

  if (config.useMock) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    return res.json(
      withMeta(
        buildMockResult({ product: product.trim(), style }),
        true,
        '当前为演示模式（USE_MOCK=true）',
      ),
    )
  }

  if (!config.apiKey) {
    return res.status(500).json({
      error: `未配置 ${PROVIDERS[config.provider]?.apiKeyEnv || 'API Key'}，请在 .env 中设置后重启服务`,
    })
  }

  try {
    const result = await callAi(
      buildPrompt({
        product: product.trim(),
        sellingPoints,
        audience,
        style,
      }),
    )
    return res.json(result)
  } catch (error) {
    console.error(error)

    if (isNetworkError(error)) {
      console.warn(`${config.providerName} 网络不可用，自动降级为演示文案`)
      return res.json(
        withMeta(
          buildMockResult({ product: product.trim(), style }),
          true,
          `无法连接 ${config.providerName}，当前为演示文案。请检查网络或 API Key 配置。`,
        ),
      )
    }

    const message = error instanceof Error ? error.message : '服务器错误'
    return res.status(500).json({ error: message })
  }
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
  if (hasDist) {
    console.log('模式: 生产（前端 + API 一体）')
  } else {
    console.log('模式: 仅 API（请先 npm run build 构建前端）')
  }
  console.log(`AI provider: ${config.provider}${config.useMock ? ' (mock)' : ''}`)
  console.log(`API Key: ${keyStatus}`)
  console.log(`Proxy: ${getProxyStatus()}`)
})
