<script setup lang="ts">
import { ref } from 'vue'
import InputForm from './components/InputForm.vue'
import ResultPanel from './components/ResultPanel.vue'
import HistoryPanel from './components/HistoryPanel.vue'
import AboutPanel from './components/AboutPanel.vue'
import PwaPrompt from './components/PwaPrompt.vue'
import { generateCopy } from './lib/api'
import { addHistoryItem, loadHistory, removeHistoryItem } from './lib/storage'
import type { GenerateResult, HistoryItem, Style } from './types'

type Tab = 'generate' | 'history' | 'about'

const activeTab = ref<Tab>('generate')
const product = ref('')
const sellingPoints = ref('')
const audience = ref('')
const style = ref<Style>('种草风')
const loading = ref(false)
const error = ref('')
const demoNotice = ref('')
const result = ref<GenerateResult | null>(null)
const history = ref<HistoryItem[]>(loadHistory())

async function handleGenerate() {
  error.value = ''
  demoNotice.value = ''

  if (!product.value.trim()) {
    error.value = '请填写商品名称'
    return
  }

  loading.value = true

  try {
    const payload = {
      product: product.value.trim(),
      sellingPoints: sellingPoints.value.trim(),
      audience: audience.value.trim(),
      style: style.value,
    }

    const data = await generateCopy(payload)
    result.value = data
    demoNotice.value = data.meta?.demo ? (data.meta.message || '当前为演示文案') : ''

    const item: HistoryItem = {
      id: crypto.randomUUID(),
      product: payload.product,
      createdAt: Date.now(),
      input: payload,
      result: data,
    }

    history.value = addHistoryItem(item)
  } catch (err) {
    error.value = err instanceof Error ? err.message : '生成失败'
  } finally {
    loading.value = false
  }
}

function openHistoryItem(item: HistoryItem) {
  product.value = item.input.product
  sellingPoints.value = item.input.sellingPoints || ''
  audience.value = item.input.audience || ''
  style.value = item.input.style
  result.value = item.result
  demoNotice.value = item.result.meta?.demo ? (item.result.meta.message || '当前为演示文案') : ''
  activeTab.value = 'generate'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleRemove(id: string) {
  history.value = removeHistoryItem(id)
}
</script>

<template>
  <div class="app">
    <header class="header">
      <h1>带货文案生成器</h1>
      <p>输入商品信息，一键生成标题、口播脚本与带货文案</p>
    </header>

    <nav class="tabs">
      <button
        type="button"
        class="tab"
        :class="{ active: activeTab === 'generate' }"
        @click="activeTab = 'generate'"
      >
        生成文案
      </button>
      <button
        type="button"
        class="tab"
        :class="{ active: activeTab === 'history' }"
        @click="activeTab = 'history'"
      >
        历史
      </button>
      <button
        type="button"
        class="tab"
        :class="{ active: activeTab === 'about' }"
        @click="activeTab = 'about'"
      >
        关于
      </button>
    </nav>

    <main class="main">
      <template v-if="activeTab === 'generate'">
        <InputForm
          v-model:product="product"
          v-model:selling-points="sellingPoints"
          v-model:audience="audience"
          v-model:style="style"
        />

        <button
          type="button"
          class="primary-btn"
          :disabled="loading"
          @click="handleGenerate"
        >
          {{ loading ? '生成中...' : '👉 一键生成文案' }}
        </button>

        <p v-if="error" class="error">{{ error }}</p>

        <p v-if="demoNotice" class="demo-notice">{{ demoNotice }}</p>

        <ResultPanel :result="result" />
      </template>

      <HistoryPanel
        v-else-if="activeTab === 'history'"
        :items="history"
        @select="openHistoryItem"
        @remove="handleRemove"
      />

      <AboutPanel v-else />
    </main>

    <PwaPrompt />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
}

.header {
  text-align: center;
  margin-bottom: 24px;
}

.header h1 {
  margin: 0 0 8px;
  font-size: 24px;
  font-weight: 700;
  color: #111827;
}

.header p {
  margin: 0;
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  padding: 4px;
  background: #f3f4f6;
  border-radius: 10px;
}

.tab {
  flex: 1;
  padding: 10px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: #6b7280;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.tab.active {
  background: #fff;
  color: #2563eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.main {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.primary-btn {
  width: 100%;
  padding: 14px 20px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.28);
  transition: transform 0.15s, opacity 0.2s;
}

.primary-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.primary-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error {
  margin: 0;
  padding: 12px;
  border-radius: 8px;
  background: #fef2f2;
  color: #dc2626;
  font-size: 14px;
}

.demo-notice {
  margin: 0;
  padding: 12px;
  border-radius: 8px;
  background: #fffbeb;
  color: #b45309;
  font-size: 13px;
  line-height: 1.5;
}
</style>
