<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRegisterSW } from 'virtual:pwa-register/vue'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const { needRefresh, updateServiceWorker } = useRegisterSW()

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null)
const showInstall = ref(false)
const dismissedInstall = ref(
  localStorage.getItem('pwa-install-dismissed') === '1',
)

onMounted(() => {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt.value = event as BeforeInstallPromptEvent
    if (!dismissedInstall.value) {
      showInstall.value = true
    }
  })

  window.addEventListener('appinstalled', () => {
    showInstall.value = false
    deferredPrompt.value = null
  })
})

async function installApp() {
  if (!deferredPrompt.value) return
  await deferredPrompt.value.prompt()
  const { outcome } = await deferredPrompt.value.userChoice
  showInstall.value = false
  deferredPrompt.value = null
  if (outcome === 'dismissed') {
    dismissedInstall.value = true
    localStorage.setItem('pwa-install-dismissed', '1')
  }
}

function dismissInstall() {
  showInstall.value = false
  dismissedInstall.value = true
  localStorage.setItem('pwa-install-dismissed', '1')
}

async function refreshApp() {
  await updateServiceWorker(true)
}
</script>

<template>
  <div v-if="showInstall" class="pwa-banner install">
    <p>添加到主屏幕，像 App 一样快速打开</p>
    <div class="actions">
      <button type="button" class="primary" @click="installApp">安装</button>
      <button type="button" class="ghost" @click="dismissInstall">稍后</button>
    </div>
  </div>

  <div v-if="needRefresh" class="pwa-banner update">
    <p>发现新版本，更新后可获得最新功能</p>
    <div class="actions">
      <button type="button" class="primary" @click="refreshApp">立即更新</button>
    </div>
  </div>
</template>

<style scoped>
.pwa-banner {
  position: fixed;
  left: 16px;
  right: 16px;
  bottom: 16px;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  border: 1px solid #e5e7eb;
}

.pwa-banner p {
  margin: 0;
  font-size: 14px;
  color: #374151;
  line-height: 1.5;
}

.actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.primary,
.ghost {
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
}

.primary {
  border: none;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #fff;
}

.ghost {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #6b7280;
}

@media (max-width: 480px) {
  .pwa-banner {
    flex-direction: column;
    align-items: stretch;
  }

  .actions {
    justify-content: flex-end;
  }
}
</style>
