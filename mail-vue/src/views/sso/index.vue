<template>
  <div class="sso-page">
    <div class="sso-card">
      <div class="sso-badge">
        <Icon :icon="status === 'error' ? 'mdi:alert-circle-outline' : 'mdi:forum-outline'" width="34" height="34" />
      </div>
      <template v-if="status === 'choose'">
        <div class="sso-title">{{ $t('ssoChooseTitle') }}</div>
        <div class="sso-desc">{{ $t('ssoChooseTip') }}</div>
        <div class="sso-accounts">
          <button v-for="acc in accounts" :key="acc.accountId" type="button" class="sso-account" @click="run(acc.accountId)">
            <span class="sso-account-email">{{ acc.email }}</span>
            <span v-if="acc.name" class="sso-account-name">{{ acc.name }}</span>
          </button>
        </div>
        <a class="sso-back" href="javascript:;" @click="goHome">{{ $t('ssoBack') }}</a>
      </template>
      <template v-else>
        <div class="sso-title">{{ $t('ssoTitle') }}</div>
        <div v-if="status === 'working'" class="sso-desc">{{ $t('ssoWorking') }}</div>
        <div v-else class="sso-desc sso-error">{{ errorMsg }}</div>
        <div v-if="status === 'working'" class="sso-spinner"><loading /></div>
        <template v-else>
          <el-button type="primary" class="sso-btn" @click="initSelection">{{ $t('ssoRetry') }}</el-button>
          <a class="sso-back" href="javascript:;" @click="goHome">{{ $t('ssoBack') }}</a>
        </template>
      </template>
    </div>
  </div>
</template>

<script setup>
import {onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import router from '@/router'
import http from '@/axios/index.js'
import {useSettingStore} from '@/store/setting.js'
import {websiteConfig} from '@/request/setting.js'
import {useI18n} from 'vue-i18n'
import {Icon} from '@iconify/vue'
import loading from '@/components/loading/index.vue'

const route = useRoute()
const settingStore = useSettingStore()
const {t} = useI18n()
const state = String(route.query.state || '')
const status = ref('working')
const errorMsg = ref('')
const accounts = ref([])

function goLogin() {
  router.replace({name: 'login', query: state ? {sso_state: state} : {}})
}

function goHome() {
  router.replace({path: '/inbox'})
}

async function initSelection() {
  if (!state) {
    status.value = 'error'
    errorMsg.value = t('ssoMissingState')
    return
  }
  if (!localStorage.getItem('token')) {
    goLogin()
    return
  }
  status.value = 'working'
  try {
    const res = await http.get('/sso/accounts')
    const list = Array.isArray(res?.accounts) ? res.accounts : []
    accounts.value = list
    if (!list.length) {
      status.value = 'error'
      errorMsg.value = t('ssoNoAccounts')
      return
    }
    if (list.length === 1) {
      await run(list[0].accountId)
      return
    }
    status.value = 'choose'
  } catch (e) {
    status.value = 'error'
    errorMsg.value = e?.message || t('ssoFailed')
  }
}

async function run(accountId) {
  if (!state) {
    status.value = 'error'
    errorMsg.value = t('ssoMissingState')
    return
  }
  if (!localStorage.getItem('token')) {
    goLogin()
    return
  }
  status.value = 'working'
  try {
    if (!settingStore.settings.cheerfulForumUrl) {
      try {
        const cfg = await websiteConfig()
        settingStore.settings = cfg
      } catch (e) {
        // 配置拉取失败时使用默认论坛地址
      }
    }
    const data = await http.post('/sso/code', {accountId: accountId || 0})
    const code = data?.code
    if (!code) throw new Error(t('ssoFailed'))
    const base = String(settingStore.settings.cheerfulForumUrl || 'https://myrealm.sryze.cc').replace(/\/+$/, '')
    window.location.href = `${base}/api/auth/oauth/mail/callback?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`
  } catch (e) {
    status.value = 'error'
    errorMsg.value = e?.message || t('ssoFailed')
  }
}

onMounted(initSelection)
</script>

<style scoped lang="scss">
.sso-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--el-bg-color-page, var(--el-bg-color));
}

.sso-card {
  width: min(420px, 100%);
  padding: 34px 28px;
  border-radius: var(--ui-radius-lg, 14px);
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  box-shadow: var(--el-box-shadow-light);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
}

.sso-badge {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.sso-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.sso-desc {
  font-size: 13px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

.sso-error {
  color: var(--el-color-danger);
}

.sso-btn {
  width: 100%;
  margin-top: 6px;
}

.sso-back {
  font-size: 13px;
  color: var(--el-color-primary);
  text-decoration: none;
}

.sso-accounts {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 4px;
}

.sso-account {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid var(--el-border-color);
  background: var(--el-fill-color-blank);
  color: var(--el-text-color-primary);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  transition: border-color .15s, background-color .15s;
}

.sso-account:hover {
  border-color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.sso-account-email {
  font-size: 14px;
  font-weight: 600;
  word-break: break-all;
}

.sso-account-name {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
