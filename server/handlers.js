import { buildPrompt, normalizeResult } from './prompt.js'
import { buildMockResult, getAiConfig, PROVIDERS, proxyFetch } from './ai.js'
import { getProxyStatus } from './fetch.js'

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
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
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
    throw new Error(data.error?.message || data.message || 'Google AI 服务调用失败')
  }

  const content = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!content) throw new Error('AI 返回内容为空')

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
          { role: 'user', content: prompt },
        ],
      }),
    },
    useProxy,
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error?.message || data.message || 'AI 服务调用失败')
  }

  const content = data.choices?.[0]?.message?.content
  if (!content) throw new Error('AI 返回内容为空')

  return normalizeResult(JSON.parse(content))
}

async function callAi(prompt) {
  const { provider } = getAiConfig()
  if (provider === 'google') return callGoogleGemini(prompt)
  return callOpenAiCompatible(prompt)
}

export function getHealthPayload() {
  const config = getAiConfig()
  return {
    provider: config.provider,
    hasKey: Boolean(config.apiKey),
    useMock: config.useMock,
    proxy: getProxyStatus(),
    onVercel: Boolean(process.env.VERCEL),
  }
}

function getKeyErrorMessage(config) {
  const envName = config.keyEnvName || 'API Key'
  if (process.env.VERCEL) {
    if (config.rawKeySet && !config.apiKey) {
      return `Key 解密失败：Vercel 环境变量中若使用 enc: 加密 Key，需同时配置 SECRET_KEY；建议直接填明文 sk-xxx`
    }
    return `未配置 ${envName}。请在 Vercel → Project → Settings → Environment Variables 添加后重新部署`
  }
  return `未配置 ${envName}，请在 .env 中设置后重启服务`
}

export async function generateCopy(payload) {
  const { product, sellingPoints, audience, style } = payload ?? {}

  if (!product?.trim()) {
    return { status: 400, body: { error: '请填写商品名称' } }
  }

  if (!style?.trim()) {
    return { status: 400, body: { error: '请选择文案风格' } }
  }

  const config = getAiConfig()

  if (config.useMock) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    return {
      status: 200,
      body: withMeta(
        buildMockResult({ product: product.trim(), style }),
        true,
        '当前为演示模式（USE_MOCK=true）',
      ),
    }
  }

  if (!config.apiKey) {
    return {
      status: 500,
      body: { error: getKeyErrorMessage(config) },
    }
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
    return { status: 200, body: result }
  } catch (error) {
    console.error(error)

    if (isNetworkError(error)) {
      return {
        status: 200,
        body: withMeta(
          buildMockResult({ product: product.trim(), style }),
          true,
          `无法连接 ${config.providerName}，当前为演示文案。请检查网络或 API Key 配置。`,
        ),
      }
    }

    const message = error instanceof Error ? error.message : '服务器错误'
    return { status: 500, body: { error: message } }
  }
}
