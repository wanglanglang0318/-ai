import { proxyFetch } from './fetch.js'
import { decryptSecret } from './secrets.js'

export const PROVIDERS = {
  qwen: {
    name: '阿里通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
    apiKeyEnv: 'DASHSCOPE_API_KEY',
    useProxy: false,
  },
  google: {
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.0-flash',
    apiKeyEnv: 'GOOGLE_API_KEY',
    useProxy: true,
  },
  doubao: {
    name: '豆包（火山方舟）',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-seed-1-6-251015',
    apiKeyEnv: 'ARK_API_KEY',
    useProxy: false,
  },
  openai: {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    apiKeyEnv: 'OPENAI_API_KEY',
    useProxy: true,
  },
}

const KEY_BY_PROVIDER = {
  qwen: ['DASHSCOPE_API_KEY', 'QWEN_API_KEY'],
  google: ['GOOGLE_API_KEY'],
  doubao: ['ARK_API_KEY'],
  openai: ['OPENAI_API_KEY'],
}

export function getAiConfig() {
  const provider = process.env.AI_PROVIDER || 'qwen'
  const preset = PROVIDERS[provider] || PROVIDERS.qwen

  const keyNames = KEY_BY_PROVIDER[provider] || ['AI_API_KEY']
  const rawKey = keyNames
    .map((name) => process.env[name])
    .find(Boolean)

  let apiKey
  try {
    apiKey = rawKey ? decryptSecret(rawKey) : undefined
  } catch {
    apiKey = undefined
  }

  return {
    provider,
    providerName: preset.name,
    apiKey,
    rawKeySet: Boolean(rawKey),
    keyEnvName: preset.apiKeyEnv,
    baseUrl: process.env.AI_BASE_URL || preset.baseUrl,
    model: process.env.AI_MODEL || preset.model,
    useMock: process.env.USE_MOCK === 'true',
    useProxy: preset.useProxy,
  }
}

export function buildMockResult({ product, style }) {
  return {
    titles: [
      `${product}真的绝了！${style}必看`,
      `后悔没早买！这款${product}太香了`,
      `${product}实测：看完再决定要不要入手`,
    ],
    scripts: {
      '30s': `姐妹们，今天必须给你们安利这款${product}！我用了一周，真的被惊艳到了。${style}表达就是：好用、省心、性价比还高。现在入手正是时候，链接放下面了，冲！`,
      '60s': `先问一句，你是不是也在找一款靠谱的${product}？我之前也踩过不少坑，直到遇到这款才真正省心。它的核心优势很明显，日常用起来特别顺手，细节也做得很到位。不管你是自己用还是送人，都很合适。我自己已经回购第二次了，真心觉得值得。如果你还在犹豫，建议先点进链接看看详情，反正了解一下不吃亏。`,
    },
    copies: [
      `【正式版】${product}采用优质用料与成熟工艺，兼顾实用性与体验感，适合追求品质生活的用户选择。`,
      `【强转化版】限时福利来了！${product}现在下单更划算，库存有限，点击下方链接立即抢购，手慢无！`,
      `【情绪版】有时候，一个小小改变就能让生活轻松很多。${product}就是这样一款让人用了就离不开的好物。`,
    ],
  }
}

export { proxyFetch }
