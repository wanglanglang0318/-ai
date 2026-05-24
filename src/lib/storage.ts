import type { HistoryItem } from '../types'

const STORAGE_KEY = 'copywriter_history'

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const items = JSON.parse(raw) as HistoryItem[]
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

export function saveHistory(items: HistoryItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function addHistoryItem(item: HistoryItem): HistoryItem[] {
  const items = [item, ...loadHistory()].slice(0, 50)
  saveHistory(items)
  return items
}

export function removeHistoryItem(id: string): HistoryItem[] {
  const items = loadHistory().filter((item) => item.id !== id)
  saveHistory(items)
  return items
}
