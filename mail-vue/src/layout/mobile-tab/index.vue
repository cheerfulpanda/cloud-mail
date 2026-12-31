<template>
  <nav class="mobile-tab" aria-label="mobile navigation">
    <button
      v-for="tab in leftTabs"
      :key="tab.name"
      type="button"
      class="tab-item"
      :class="{ 'is-active': isActive(tab) }"
      :aria-current="isActive(tab) ? 'page' : undefined"
      @click="go(tab)"
    >
      <Icon :icon="tab.icon" width="22" height="22"/>
      <span>{{ t(tab.label) }}</span>
    </button>

    <button type="button" class="tab-compose" :aria-label="t('compose')" @click="openCompose">
      <Icon icon="cm:compose" width="24" height="24"/>
    </button>

    <button
      v-for="tab in rightTabs"
      :key="tab.name"
      type="button"
      class="tab-item"
      :class="{ 'is-active': isActive(tab) }"
      :aria-current="isActive(tab) ? 'page' : undefined"
      @click="go(tab)"
    >
      <Icon :icon="tab.icon" width="22" height="22"/>
      <span>{{ t(tab.label) }}</span>
    </button>
  </nav>
</template>

<script setup>
import {computed} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useI18n} from 'vue-i18n'
import {Icon} from '@iconify/vue'
import {useUiStore} from '@/store/ui.js'

const {t} = useI18n()
const route = useRoute()
const router = useRouter()
const uiStore = useUiStore()

const leftTabs = [
  {name: 'email', label: 'inbox', icon: 'cm:inbox', to: {name: 'email'}},
  {name: 'send', label: 'sent', icon: 'cm:send', to: {name: 'send'}},
]
const rightTabs = [
  {name: 'star', label: 'starred', icon: 'cm:star', to: {name: 'star'}},
  {name: 'setting', label: 'settings', icon: 'cm:user', to: {name: 'setting'}},
]

const activeName = computed(() => {
  const name = route.name
  if (name === 'content') {
    const mailbox = route.params.mailbox
    if (mailbox === 'sent') return 'send'
    if (mailbox === 'starred') return 'star'
    if (mailbox === 'inbox' || mailbox === 'folder' || mailbox === 'trash') return 'email'
  }
  return name
})

function isActive(tab) {
  return activeName.value === tab.name
}

function go(tab) {
  if (isActive(tab)) return
  router.push(tab.to)
}

function openCompose() {
  uiStore.writerRef?.open?.()
}
</script>

<style scoped lang="scss">
.mobile-tab {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 90;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center;
  height: calc(var(--ui-tab-h) + env(safe-area-inset-bottom, 0px));
  padding-bottom: env(safe-area-inset-bottom, 0px);
  background: color-mix(in srgb, var(--el-bg-color) 88%, transparent);
  backdrop-filter: saturate(180%) blur(18px);
  -webkit-backdrop-filter: saturate(180%) blur(18px);
  border-top: 1px solid var(--el-border-color-lighter);
  box-shadow: 0 -8px 24px rgba(15, 23, 42, 0.08);
  user-select: none;
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  height: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--el-text-color-secondary);
  font-size: 11px;
  line-height: 1;
  transition: color 0.15s ease, transform 0.15s ease;

  &:active {
    transform: scale(0.94);
  }

  &.is-active {
    color: var(--el-color-primary);
    font-weight: 600;

    .iconify {
      filter: drop-shadow(0 4px 8px var(--ui-accent-ring));
    }
  }
}

.tab-compose {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  justify-self: center;
  width: 50px;
  height: 50px;
  border: 0;
  border-radius: 50%;
  color: #fff;
  background: linear-gradient(140deg, var(--el-color-primary-light-3), var(--el-color-primary) 45%, var(--el-color-primary-dark-2));
  box-shadow: 0 10px 22px var(--ui-accent-ring), inset 0 1px 0 rgba(255, 255, 255, 0.35);
  cursor: pointer;
  transition: transform 0.15s ease;

  &:active {
    transform: scale(0.93);
  }
}
</style>
