import type { GenerateRequest, GenerateResult } from '../types'

export async function generateCopy(
  payload: GenerateRequest,
): Promise<GenerateResult> {
  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || '生成失败，请稍后重试')
  }

  return data as GenerateResult
}
