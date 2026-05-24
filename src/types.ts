export type Style =
  | '种草风'
  | '测评风'
  | '高转化带货'
  | '幽默搞笑'
  | '情绪故事'

export interface GenerateRequest {
  product: string
  sellingPoints?: string
  audience?: string
  style: Style
}

export interface GenerateResult {
  titles: string[]
  scripts: {
    '30s': string
    '60s': string
  }
  copies: string[]
  meta?: {
    demo: boolean
    message?: string
  }
}

export interface HistoryItem {
  id: string
  product: string
  createdAt: number
  input: GenerateRequest
  result: GenerateResult
}

export const STYLES: Style[] = [
  '种草风',
  '测评风',
  '高转化带货',
  '幽默搞笑',
  '情绪故事',
]
