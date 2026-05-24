<script setup lang="ts">
import { ref } from 'vue'
import type { GenerateResult } from '../types'

defineProps<{
  result: GenerateResult | null
}>()

const copiedKey = ref('')

async function copyText(text: string, key: string) {
  try {
    await navigator.clipboard.writeText(text)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 1500)
  } catch {
    alert('复制失败，请手动复制')
  }
}

function copyAll(items: string[], key: string) {
  copyText(items.filter(Boolean).join('\n\n'), key)
}
</script>

<template>
  <section v-if="result" class="result-panel">
    <article class="card result-card">
      <header class="result-header">
        <h2>爆款标题</h2>
        <button
          type="button"
          class="copy-btn"
          title="复制全部标题"
          @click="copyAll(result.titles, 'titles-all')"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
            />
          </svg>
          {{ copiedKey === 'titles-all' ? '已复制' : '复制' }}
        </button>
      </header>
      <ul class="result-list">
        <li v-for="(title, index) in result.titles" :key="index">
          <span>{{ title }}</span>
          <button
            type="button"
            class="copy-btn icon-only"
            :title="`复制标题 ${index + 1}`"
            @click="copyText(title, `title-${index}`)"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
              />
            </svg>
          </button>
        </li>
      </ul>
    </article>

    <article class="card result-card">
      <header class="result-header">
        <h2>短视频口播脚本</h2>
      </header>
      <div class="script-block">
        <div class="script-head">
          <h3>30 秒版本</h3>
          <button
            type="button"
            class="copy-btn"
            title="复制 30 秒脚本"
            @click="copyText(result.scripts['30s'], 'script-30s')"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
              />
            </svg>
            {{ copiedKey === 'script-30s' ? '已复制' : '复制' }}
          </button>
        </div>
        <p>{{ result.scripts['30s'] }}</p>
      </div>

      <div class="script-block">
        <div class="script-head">
          <h3>60 秒版本</h3>
          <button
            type="button"
            class="copy-btn"
            title="复制 60 秒脚本"
            @click="copyText(result.scripts['60s'], 'script-60s')"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
              />
            </svg>
            {{ copiedKey === 'script-60s' ? '已复制' : '复制' }}
          </button>
        </div>
        <p>{{ result.scripts['60s'] }}</p>
      </div>
    </article>

    <article class="card result-card">
      <header class="result-header">
        <h2>带货文案</h2>
        <button
          type="button"
          class="copy-btn"
          title="复制全部文案"
          @click="copyAll(result.copies, 'copies-all')"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              fill="currentColor"
              d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
            />
          </svg>
          {{ copiedKey === 'copies-all' ? '已复制' : '复制' }}
        </button>
      </header>
      <div class="copy-list">
        <div
          v-for="(copy, index) in result.copies"
          :key="index"
          class="copy-item"
        >
          <div class="copy-label">
            {{ ['正式版', '强转化版', '情绪版'][index] || `版本 ${index + 1}` }}
          </div>
          <p>{{ copy }}</p>
          <button
            type="button"
            class="copy-btn"
            :title="`复制${['正式版', '强转化版', '情绪版'][index]}`"
            @click="copyText(copy, `copy-${index}`)"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"
              />
            </svg>
            {{ copiedKey === `copy-${index}` ? '已复制' : '复制' }}
          </button>
        </div>
      </div>
    </article>

    <p class="result-footer">需要定制功能或商业合作，可联系微信：Bob11_0</p>
  </section>
</template>

<style scoped>
.result-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 20px;
}

.result-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.result-header h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.result-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.result-list li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  line-height: 1.6;
  color: #111827;
}

.script-block + .script-block {
  margin-top: 4px;
}

.script-block {
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
}

.script-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.script-head h3 {
  margin: 0;
  font-size: 14px;
  color: #2563eb;
}

.script-block p,
.copy-item p {
  margin: 0;
  white-space: pre-wrap;
  line-height: 1.7;
  color: #111827;
}

.copy-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.copy-item {
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
}

.copy-label {
  font-size: 13px;
  font-weight: 600;
  color: #2563eb;
  margin-bottom: 8px;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #fff;
  color: #4b5563;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s;
}

.copy-btn:hover {
  border-color: #93c5fd;
  color: #2563eb;
  background: #eff6ff;
}

.copy-btn.icon-only {
  padding: 6px;
}

.copy-item .copy-btn {
  margin-top: 10px;
}

.result-footer {
  margin: 4px 0 0;
  text-align: center;
  font-size: 12px;
  color: #9ca3af;
  line-height: 1.5;
}
</style>
