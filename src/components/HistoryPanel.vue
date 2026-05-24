<script setup lang="ts">
import type { HistoryItem } from '../types'

defineProps<{
  items: HistoryItem[]
}>()

const emit = defineEmits<{
  select: [item: HistoryItem]
  remove: [id: string]
}>()

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <section class="history-panel">
    <div v-if="items.length === 0" class="empty card">
      <p>暂无历史记录</p>
      <span>生成文案后会自动保存在本地</span>
    </div>

    <ul v-else class="history-list">
      <li v-for="item in items" :key="item.id" class="card history-item">
        <button type="button" class="history-main" @click="emit('select', item)">
          <strong>{{ item.product }}</strong>
          <span>{{ item.input.style }} · {{ formatTime(item.createdAt) }}</span>
        </button>
        <button
          type="button"
          class="delete-btn"
          title="删除记录"
          @click="emit('remove', item.id)"
        >
          删除
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.history-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty {
  text-align: center;
  color: #6b7280;
}

.empty p {
  margin: 0 0 6px;
  font-size: 15px;
  color: #374151;
}

.empty span {
  font-size: 13px;
}

.history-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  overflow: hidden;
}

.history-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 14px 16px;
  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.history-main strong {
  font-size: 15px;
  color: #111827;
}

.history-main span {
  font-size: 13px;
  color: #6b7280;
}

.delete-btn {
  margin-right: 12px;
  padding: 6px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #6b7280;
  font-size: 13px;
  cursor: pointer;
  flex-shrink: 0;
}

.delete-btn:hover {
  border-color: #fca5a5;
  color: #dc2626;
  background: #fef2f2;
}
</style>
