<script setup lang="ts">
import type { Style } from '../types'
import { STYLES } from '../types'

const product = defineModel<string>('product', { default: '' })
const sellingPoints = defineModel<string>('sellingPoints', { default: '' })
const audience = defineModel<string>('audience', { default: '' })
const style = defineModel<Style>('style', { default: '种草风' })

const styleOptions = STYLES
</script>

<template>
  <section class="card input-form">
    <h2 class="section-title">商品信息</h2>

    <label class="field">
      <span class="label">商品名称 <em>*</em></span>
      <input
        v-model="product"
        type="text"
        placeholder="例如：便携榨汁杯"
        maxlength="80"
      />
    </label>

    <label class="field">
      <span class="label">商品卖点</span>
      <textarea
        v-model="sellingPoints"
        rows="3"
        placeholder="例如：一键清洗、续航持久、轻量便携（可选）"
      />
    </label>

    <label class="field">
      <span class="label">目标人群</span>
      <input
        v-model="audience"
        type="text"
        placeholder="例如：上班族、宝妈、健身人群（可选）"
        maxlength="60"
      />
    </label>

    <div class="field">
      <span class="label">文案风格 <em>*</em></span>
      <div class="style-grid">
        <button
          v-for="item in styleOptions"
          :key="item"
          type="button"
          class="style-chip"
          :class="{ active: style === item }"
          @click="style = item"
        >
          {{ item }}
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.input-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-size: 14px;
  color: #374151;
}

.label em {
  color: #ef4444;
  font-style: normal;
}

input,
textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 15px;
  color: #111827;
  background: #fff;
  transition: border-color 0.2s, box-shadow 0.2s;
  box-sizing: border-box;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

textarea {
  resize: vertical;
  min-height: 88px;
  line-height: 1.5;
}

.style-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.style-chip {
  padding: 8px 14px;
  border: 1px solid #d1d5db;
  border-radius: 999px;
  background: #fff;
  color: #4b5563;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.style-chip:hover {
  border-color: #93c5fd;
  color: #2563eb;
}

.style-chip.active {
  border-color: transparent;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #fff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25);
}
</style>
