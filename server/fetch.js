import { ProxyAgent, fetch as undiciFetch } from 'undici'

function getProxyUrl() {
  return (
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    ''
  ).trim()
}

let dispatcher

function getDispatcher() {
  const proxyUrl = getProxyUrl()
  if (!proxyUrl) return undefined
  if (!dispatcher) {
    dispatcher = new ProxyAgent(proxyUrl)
  }
  return dispatcher
}

export function getProxyStatus() {
  const proxyUrl = getProxyUrl()
  return proxyUrl || '未配置'
}

export function proxyFetch(url, options = {}, useProxy = true) {
  const agent = useProxy ? getDispatcher() : undefined
  return undiciFetch(url, {
    ...options,
    ...(agent ? { dispatcher: agent } : {}),
  })
}
