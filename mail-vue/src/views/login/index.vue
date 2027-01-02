<template>
  <div id="login-box" :style=" background ? 'background: var(--el-bg-color)' : ''">
    <div class="oauth-loading" :class="oauthLoading ? 'loading-show' : 'loading-hide'">
      <loading/>
    </div>
    <div class="mail-bg" v-if="!settingStore.settings.background" aria-hidden="true"><span class="mail-bg-orb"></span></div>
    <video v-else-if="isVideoBackground" class="login-bg-video" :src="backgroundUrl" autoplay muted loop playsinline preload="auto"></video>
    <div v-else class="login-bg-image" :style="background"></div>
    <div class="form-wrapper">
      <div class="container">
        <div class="brand-row">
          <img class="brand-logo" :src="logoUrl" alt="" />
          <span class="form-title">{{ settingStore.settings.title }}</span>
        </div>
        <span class="form-desc" v-if="show === 'login'">{{ $t('loginTitle') }}</span>
        <span class="form-desc" v-else>{{ $t('regTitle') }}</span>
        <div v-show="show === 'login'">
          <el-input :class="!hideLoginDomain ? 'email-input' : ''" v-model="form.email"
                    type="text" :placeholder="$t('emailAccount')" autocomplete="off" @keyup.enter="submit">
            <template #append v-if="!hideLoginDomain">
              <div @click.stop="openSelect">
                <el-select
                    v-if="show === 'login'"
                    ref="mySelect"
                    v-model="suffix"
                    :placeholder="$t('select')"
                    class="select"
                >
                  <el-option
                      v-for="item in domainList"
                      :key="item"
                      :label="item"
                      :value="item"
                  />
                </el-select>
                <div style="color: var(--el-text-color-primary)">
                  <span>{{ suffix }}</span>
                  <Icon class="setting-icon" icon="mingcute:down-small-fill" width="20" height="20"/>
                </div>
              </div>
            </template>
          </el-input>
          <el-input v-model="form.password" :placeholder="$t('password')" type="password" autocomplete="off" @keyup.enter="submit">
          </el-input>
          <div id="login-turnstile">
            <div v-if="show === 'login' && loginTurnstileRequired" class="auth-turnstile">
              <div ref="loginTurnstileContainer" :key="turnstileContainerKey"></div>
              <span class="turnstile-error" v-if="botJsError">{{ $t('verifyModuleFailed', {action: $t('loginBtn')}) }}</span>
            </div>
          </div>
          <div class="agreement-check">
            <el-checkbox v-model="agreedLogin">
              <span class="agreement-text">{{ $t('agreePrefix') }}<a class="agreement-link" href="javascript:;" @click.stop.prevent="openAgreement('login')">{{ $t('userAgreement') }}</a>{{ $t('and') }}<a class="agreement-link" href="javascript:;" @click.stop.prevent="openPolicy('login')">{{ $t('privacyPolicy') }}</a></span>
            </el-checkbox>
          </div>
          <el-button class="btn" type="primary" @click="submit" :loading="loginLoading"
          >{{ $t('loginBtn') }}
          </el-button>
          <el-button v-for="p in oauthProviders" :key="p.key" class="btn" style="margin-top: 10px" @click="oauthLogin(p.key)">
            <el-avatar v-if="p.iconType === 'image'" :src="p.icon" :size="18" style="margin-right: 10px" />
            <Icon v-else :icon="p.icon" width="18" height="18" style="margin-right: 10px" />
            {{ p.label }}
          </el-button>
        </div>
        <div v-show="show !== 'login'">
          <el-input :class="!hideLoginDomain ? 'email-input' : ''" v-model="registerForm.email" type="text" :placeholder="$t('emailAccount')"
                    autocomplete="off" @keyup.enter="submitRegister">
            <template #append v-if="!hideLoginDomain">
              <div @click.stop="openSelect">
                <el-select
                    v-if="show !== 'login'"
                    ref="mySelect"
                    v-model="suffix"
                    :placeholder="$t('select')"
                    class="select"
                >
                  <el-option
                      v-for="item in domainList"
                      :key="item"
                      :label="item"
                      :value="item"
                  />
                </el-select>
                <div>
                  <span>{{ suffix }}</span>
                  <Icon class="setting-icon" icon="mingcute:down-small-fill" width="20" height="20"/>
                </div>
              </div>
            </template>
          </el-input>
          <el-input v-model="registerForm.password" :placeholder="$t('password')" type="password" autocomplete="off" @keyup.enter="submitRegister"/>
          <el-input v-model="registerForm.confirmPassword" :placeholder="$t('confirmPwd')" type="password"
                    autocomplete="off" @keyup.enter="submitRegister"/>
          <el-input v-if="settingStore.settings.regKey === 0" v-model="registerForm.code" :placeholder="$t('regKey')"
                    type="text" autocomplete="off" @keyup.enter="submitRegister"/>
          <el-input v-if="settingStore.settings.regKey === 2" v-model="registerForm.code"
                    :placeholder="$t('regKeyOptional')" type="text" autocomplete="off" @keyup.enter="submitRegister"/>
          <template v-if="settingStore.settings.regEmailVerify === 0">
            <el-input v-model="registerForm.verifyEmail" :placeholder="$t('verifyEmailPlaceholder')"
                      type="email" autocomplete="email" @keyup.enter="submitRegister"/>
            <div class="verify-code-row">
              <el-input v-model="registerForm.emailCode" :placeholder="$t('verifyCodePlaceholder')"
                        type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" @keyup.enter="submitRegister"/>
              <el-button class="send-code-btn" :loading="sendCodeLoading" :disabled="countdown > 0"
                         @click="sendEmailCode">
                {{ countdown > 0 ? $t('resendCodeCountdown', { s: countdown }) : $t('sendVerifyCode') }}
              </el-button>
            </div>
            <div class="verify-agree">
              {{ $t('verifyAgreePrefix') }}
              <a class="agreement-link" href="javascript:;" @click.prevent.stop="openAgreement('register')">{{ $t('userAgreement') }}</a>{{ $t('and') }}<a class="agreement-link" href="javascript:;" @click.prevent.stop="openPolicy('register')">{{ $t('privacyPolicy') }}</a>
            </div>
          </template>
          <div id="register-turnstile">
            <div v-if="show === 'register' && registerTurnstileRequired" class="auth-turnstile">
              <div ref="registerTurnstileContainer" :key="turnstileContainerKey"></div>
              <span class="turnstile-error" v-if="botJsError">{{ $t('verifyModuleFailed', {action: $t('regBtn')}) }}</span>
            </div>
          </div>
          <div class="agreement-check">
            <el-checkbox v-model="agreedRegister">
              <span class="agreement-text">{{ $t('agreePrefix') }}<a class="agreement-link" href="javascript:;" @click.stop.prevent="openAgreement('register')">{{ $t('userAgreement') }}</a>{{ $t('and') }}<a class="agreement-link" href="javascript:;" @click.stop.prevent="openPolicy('register')">{{ $t('privacyPolicy') }}</a></span>
            </el-checkbox>
          </div>
          <el-button class="btn" style="margin: 0" type="primary" @click="submitRegister" :loading="registerLoading"
          >{{ $t('regBtn') }}
          </el-button>
          <el-button v-for="p in oauthProviders" :key="p.key" class="btn" style="margin-top: 10px" @click="oauthLogin(p.key)">
            <el-avatar v-if="p.iconType === 'image'" :src="p.icon" :size="18" style="margin-right: 10px" />
            <Icon v-else :icon="p.icon" width="18" height="18" style="margin-right: 10px" />
            {{ p.label }}
          </el-button>
        </div>
        <template v-if="settingStore.settings.register === 0">
          <div class="switch" @click="show = 'register'" v-if="show === 'login'">{{ $t('noAccount') }}
            <span>{{ $t('regSwitch') }}</span></div>
          <div class="switch" @click="show = 'login'" v-else>{{ $t('hasAccount') }} <span>{{ $t('loginSwitch') }}</span>
          </div>
        </template>
      </div>
    </div>
    <el-dialog class="bind-dialog" v-model="showBindForm" :title="isOneClickBind ? $t('oneClickRegTitle') : $t('regEmailTitle')" >
      <div class="bind-container">
        <div v-if="isOneClickBind" class="bind-tip">{{ $t('oneClickRegTip') }}</div>
        <el-input :class="(!hideLoginDomain || isOneClickBind) ? 'email-input' : ''" v-model="bindForm.email" type="text" :placeholder="isOneClickBind ? $t('emailPrefix') : $t('emailAccount')" autocomplete="off" @keyup.enter="bind">
          <template #append v-if="!hideLoginDomain || (isOneClickBind && domainList.length > 0)">
            <div @click.stop="openSelect">
              <el-select
                  ref="mySelect"
                  v-model="suffix"
                  :placeholder="$t('select')"
                  class="select"
              >
                <el-option
                    v-for="item in domainList"
                    :key="item"
                    :label="item"
                    :value="item"
                />
              </el-select>
              <div>
                <span>{{ suffix }}</span>
                <Icon class="setting-icon" icon="mingcute:down-small-fill" width="20" height="20"/>
              </div>
            </div>
          </template>
        </el-input>
        <template v-if="!isOneClickBind">
          <el-input v-if="settingStore.settings.regKey === 0" v-model="bindForm.code" :placeholder="$t('regKey')"
                    type="text" autocomplete="off" @keyup.enter="bind"/>
          <el-input v-if="settingStore.settings.regKey === 2" v-model="bindForm.code"
                    :placeholder="$t('regKeyOptional')" type="text" autocomplete="off" @keyup.enter="bind"/>
        </template>
        <el-button class="btn" type="primary" @click="bind" :loading="bindLoading"
        >{{ isOneClickBind ? $t('oneClickRegBtn') : $t('bindBtn') }}
        </el-button>
      </div>
    </el-dialog>
    <el-dialog v-model="showAgreement" class="agreement-dialog" width="min(680px, 92vw)" top="7vh" append-to-body>
      <template #header>
        <div class="agreement-head">
          <span class="agreement-title">{{ agreement.title }}</span>
          <span class="agreement-meta">{{ agreementVersionText }}</span>
        </div>
      </template>
      <div class="agreement-body">
        <div v-for="(sec, i) in agreement.sections" :key="i" class="agreement-section">
          <div class="agreement-heading">{{ sec.heading }}</div>
          <p v-for="(para, j) in sec.paragraphs" :key="j" class="agreement-para">{{ para }}</p>
        </div>
      </div>
      <template #footer>
        <div class="agreement-footer">
          <el-button v-if="agreementDoc === 'user'" @click="showAgreement = false">{{ $t('cancel') }}</el-button>
          <el-button type="primary" @click="onAgreementPrimary">{{ agreementDoc === 'privacy' ? $t('confirm') : $t('agreeAndClose') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import router from "@/router";
import {useRoute} from "vue-router";
import {computed, nextTick, onBeforeUnmount, reactive, ref, watch} from "vue";
import {login} from "@/request/login.js";
import {register, sendRegisterEmailCode} from "@/request/login.js";
import {USER_AGREEMENT, PRIVACY_POLICY} from "@/constants/agreement.js";
import {websiteConfig} from "@/request/setting.js";
import {isEmail} from "@/utils/verify-utils.js";
import {useSettingStore} from "@/store/setting.js";
import {useUiStore} from "@/store/ui.js";
import {Icon} from "@iconify/vue";
import {cvtR2Url} from "@/utils/convert.js";
import {initUser} from '@/init/init.js'
import {useI18n} from "vue-i18n";
import {oauthBindUser, oauthLinuxDoLogin, oauthGithubLogin, oauthGoogleLogin, oauthCheerfulLogin} from "@/request/ouath.js";
import {reloadTurnstileScript} from "@/utils/turnstile-script.js";
import loading from "@/components/loading/index.vue";

const {t, locale} = useI18n();
const logoUrl = computed(() => `${import.meta.env.BASE_URL}${uiStore.dark ? 'logo-dark.png' : 'logo.png'}`)
const showAgreement = ref(false)
const agreementTarget = ref('login')
const agreementDoc = ref('user')
const agreedLogin = ref(false)
const agreedRegister = ref(false)
const agreementSource = computed(() => agreementDoc.value === 'privacy' ? PRIVACY_POLICY : USER_AGREEMENT)
const agreement = computed(() => agreementSource.value[locale.value === 'zh' ? 'zh' : 'en'])
const agreementVersionText = computed(() => locale.value === 'zh'
    ? `版本 ${agreementSource.value.version} · 更新日期：${agreementSource.value.updatedAt.zh}`
    : `Version ${agreementSource.value.version} · Updated: ${agreementSource.value.updatedAt.en}`)

function openAgreement(target) {
  agreementTarget.value = target
  agreementDoc.value = 'user'
  showAgreement.value = true
}

function openPolicy(target) {
  agreementTarget.value = target
  agreementDoc.value = 'privacy'
  showAgreement.value = true
}

function onAgreementPrimary() {
  if (agreementDoc.value === 'privacy') {
    showAgreement.value = false
    return
  }
  agreeFromDialog()
}

function agreeFromDialog() {
  if (agreementTarget.value === 'login') agreedLogin.value = true
  else agreedRegister.value = true
  showAgreement.value = false
}

function ensureAgreed(target) {
  const ok = target === 'login' ? agreedLogin.value : agreedRegister.value
  if (!ok) {
    ElMessage({message: t('agreeRequiredMsg'), type: 'error', plain: true})
  }
  return ok
}
const uiStore = useUiStore();
const settingStore = useSettingStore();
const route = useRoute();
const loginLoading = ref(false)
const bindLoading = ref(false)
const oauthLoading = ref(false);
const showBindForm = ref(false);
const show = ref('login')

const oauthKeys = ['linuxdo', 'github', 'google', 'cheerful']

const oauthProvider = computed(() => {
  const fromState = route.query.state
  if (oauthKeys.includes(fromState)) return fromState
  const fromStore = sessionStorage.getItem('oauthProvider')
  return oauthKeys.includes(fromStore) ? fromStore : null
})

const oauthProviders = computed(() => {
  const allProviders = [
    { key: 'google', label: 'Google', icon: 'devicon:google', iconType: 'iconify' },
    { key: 'github', label: 'GitHub', icon: 'codicon:github-inverted', iconType: 'iconify' },
    { key: 'linuxdo', label: 'LinuxDo', icon: '/image/linuxdo.webp', iconType: 'image' },
    { key: 'cheerful', label: 'Cheerful领域', icon: 'mdi:forum-outline', iconType: 'iconify' },
  ]
  return allProviders.filter(p => {
    if (settingStore.settings[p.key + 'Switch'] !== 0) return false
    if (p.key === 'cheerful') return !!settingStore.settings.cheerfulClientId && !!settingStore.settings.cheerfulForumUrl
    return true
  })
})

const bindProvider = ref('')
const isOneClickBind = computed(() => bindProvider.value === 'cheerful')
const bindForm = reactive({
  email: '',
  oauthUserId: '',
  code: ''
})

const form = reactive({
  email: '',
  password: '',

});
const mySelect = ref()
const suffix = ref('')
const registerForm = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  code: null,
  verifyEmail: '',
  emailCode: ''
})
const sendCodeLoading = ref(false)
const countdown = ref(0)
let countdownTimer = null

function clearCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  countdown.value = 0
}

function startCountdown(seconds) {
  clearCountdown()
  countdown.value = seconds
  countdownTimer = setInterval(() => {
    countdown.value -= 1
    if (countdown.value <= 0) clearCountdown()
  }, 1000)
}

function sendEmailCode() {
  if (sendCodeLoading.value || countdown.value > 0) return
  if (settingStore.settings.regEmailVerify !== 0) return

  const email = (registerForm.verifyEmail || '').trim()

  if (!email) {
    ElMessage({
      message: t('verifyEmailEmptyMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (!isEmail(email)) {
    ElMessage({
      message: t('notEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  sendCodeLoading.value = true
  sendRegisterEmailCode(email).then(() => {
    ElMessage({
      message: t('codeSentMsg'),
      type: 'success',
      plain: true,
    })
    startCountdown(60)
  }).finally(() => {
    sendCodeLoading.value = false
  })
}

onBeforeUnmount(clearCountdown)
const domainList = settingStore.domainList;
const registerLoading = ref(false)
suffix.value = domainList[0]
let verifyToken = ''
let turnstileId = null
const botJsError = ref(false)
const turnstileRendering = ref(false)
const loginTurnstileContainer = ref(null)
const registerTurnstileContainer = ref(null)
const turnstileContainer = computed(() => show.value === 'login' ? loginTurnstileContainer.value : registerTurnstileContainer.value)
const turnstileContainerKey = ref(0)
let turnstileScriptPromise = null
let turnstileSyncScheduled = false

const loginTurnstileRequired = computed(() => {
  const {loginVerify, loginVerifyOpen} = settingStore.settings
  return loginVerify === 0 || (loginVerify === 2 && !!loginVerifyOpen)
})

const registerTurnstileRequired = computed(() => {
  const {registerVerify, regVerifyOpen} = settingStore.settings
  return registerVerify === 0 || (registerVerify === 2 && !!regVerifyOpen)
})

const currentTurnstileRequired = computed(() => show.value === 'login' ? loginTurnstileRequired.value : registerTurnstileRequired.value)

function clearTurnstile() {
  if (turnstileId !== null) window.turnstile?.remove(turnstileId)
  turnstileId = null
  botJsError.value = false
  verifyToken = ''
}

// 等待 index.html 里预加载的 Turnstile SDK 就绪；超时则兜底重新注入显式渲染脚本
function waitForTurnstileApi(timeout = 6000) {
  if (window.turnstile?.render) return Promise.resolve(window.turnstile)
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const started = Date.now()
      const timer = setInterval(() => {
        if (window.turnstile?.render) {
          clearInterval(timer)
          resolve(window.turnstile)
          return
        }
        if (Date.now() - started > timeout) {
          clearInterval(timer)
          reloadTurnstileScript().then(resolve).catch(reject)
        }
      }, 150)
    }).finally(() => {
      turnstileScriptPromise = null
    })
  }
  return turnstileScriptPromise
}

function renderTurnstile(api, container) {
  turnstileId = api.render(container, {
    sitekey: settingStore.settings.siteKey,
    size: 'flexible',
    callback: (token) => {
      if (turnstileContainer.value !== container) return
      verifyToken = token
      botJsError.value = false
    },
    'expired-callback': () => {
      if (turnstileContainer.value === container) verifyToken = ''
    },
    'error-callback': () => {
      if (turnstileContainer.value !== container) return true
      verifyToken = ''
      botJsError.value = true
      return true
    }
  })
}

// 进入页面 / 切换登录注册 / 需要验证时立即渲染人机验证，不再等点击按钮后才弹出
async function ensureTurnstile() {
  if (!currentTurnstileRequired.value || !settingStore.settings.siteKey) return
  if (turnstileRendering.value || turnstileId !== null) return
  turnstileRendering.value = true
  botJsError.value = false
  try {
    await nextTick()
    const container = turnstileContainer.value
    if (!container) return
    const api = await waitForTurnstileApi()
    if (!currentTurnstileRequired.value || turnstileContainer.value !== container) return
    if (turnstileId === null) renderTurnstile(api, container)
  } catch (error) {
    console.warn('Turnstile load failed', error)
    if (currentTurnstileRequired.value) botJsError.value = true
  } finally {
    turnstileRendering.value = false
  }
}

// 合并同一轮变更里的多次重置请求，避免重复渲染
function scheduleTurnstileSync() {
  if (turnstileSyncScheduled) return
  turnstileSyncScheduled = true
  nextTick(async () => {
    turnstileSyncScheduled = false
    clearTurnstile()
    if (currentTurnstileRequired.value) await ensureTurnstile()
  })
}

watch([currentTurnstileRequired, () => settingStore.settings.siteKey, () => show.value], scheduleTurnstileSync, {immediate: true})
onBeforeUnmount(clearTurnstile)

function needsTurnstile(mode, open) {
  const required = mode === 0 || (mode === 2 && !!open)
  if (!required || verifyToken) return false
  // 未完成验证时给出提示；组件还没渲染或出错时兜底重试
  if (botJsError.value) {
    scheduleTurnstileSync()
  } else if (!turnstileId && !turnstileRendering.value) {
    scheduleTurnstileSync()
  }
  ElMessage({message: t('botVerifyMsg'), type: 'error', plain: true})
  return true
}

const loginOpacity = computed(() => {
  const opacity = settingStore.settings.loginOpacity
  return uiStore.dark ? `rgba(0, 0, 0, ${opacity})` : `rgba(255, 255, 255, ${opacity})`
})

const hideLoginDomain = computed(() => settingStore.settings.loginDomain === 1)

const backgroundUrl = computed(() => settingStore.settings.background ? cvtR2Url(settingStore.settings.background) : '')

const isVideoBackground = computed(() => /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(backgroundUrl.value))

const background = computed(() => {

  return settingStore.settings.background ? {
    'background-image': `url(${cvtR2Url(settingStore.settings.background)})`,
    'background-repeat': 'no-repeat',
    'background-size': 'cover',
    'background-position': 'center'
  } : ''
})

const openSelect = () => {
  mySelect.value.toggleMenu()
}

const getFullEmail = (email) => {
  return hideLoginDomain.value ? email : email + suffix.value
}

const getEmailName = (email) => {
  return email.split('@')[0]
}

function oauthLogin(provider) {
  if (!ensureAgreed(show.value === 'login' ? 'login' : 'register')) return
  const clientId = settingStore.settings[provider + 'ClientId']
  const redirectUri = encodeURIComponent(window.location.origin + '/login')
  sessionStorage.setItem('oauthProvider', provider)
  const forumUrl = String(settingStore.settings.cheerfulForumUrl || '').replace(/\/+$/, '')
  const authorizeUrls = {
    cheerful: forumUrl ? `${forumUrl}/api/oauth/authorize?client_id=${encodeURIComponent(clientId || '')}&redirect_uri=${redirectUri}&response_type=code&state=cheerful` : '',
    linuxdo: `https://connect.linux.do/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=openid+profile+email&state=${provider}`,
    github: `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=user:email&state=${provider}`,
    google: `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=openid+profile+email&state=${provider}`,
  }
  window.location.href = authorizeUrls[provider]
}

const loginFns = {
  linuxdo: oauthLinuxDoLogin,
  github: oauthGithubLogin,
  google: oauthGoogleLogin,
  cheerful: oauthCheerfulLogin,
}

oauthGetUser();

async function oauthGetUser() {

  const params = new URLSearchParams(window.location.search)
  const code = params.get('code')
  if (!code || !oauthProvider.value) return

  const provider = oauthProvider.value
  oauthLoading.value = true
  sessionStorage.removeItem('oauthProvider')
  window.history.replaceState({}, '', window.location.origin + window.location.pathname)

  loginFns[provider](code, window.location.origin + '/login').then(data => {

    bindForm.oauthUserId = data.userInfo.oauthUserId;
    bindProvider.value = provider;

    if (!data.token) {
      if (provider === 'cheerful') {
        const guess = String(data.userInfo.username || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').replace(/^[._-]+|[._-]+$/g, '').slice(0, 32)
        bindForm.email = guess
      }
      showBindForm.value = true
      oauthLoading.value = false
      ElMessage({
        message: provider === 'cheerful' ? '请填写邮箱前缀完成一键注册' : '请注册绑定一个邮箱',
        type: 'warning',
        duration: 4000,
        plain: true,
      })
      return;
    }

    saveToken(data.token);
  }).catch(() => {
    oauthLoading.value = false
  })
}

function bind() {

  if (bindLoading.value) return

  let prefix = String(bindForm.email || '').trim()
  if (isOneClickBind.value) {
    prefix = prefix.replace(/^@+/, '').replace(/@.*$/, '').toLowerCase()
  }

  if (!prefix) {
    ElMessage({
      message: isOneClickBind.value ? t('emptyEmailPrefixMsg') : t('emptyEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (prefix.length < settingStore.settings.minEmailPrefix) {
    ElMessage({
      message: t('minEmailPrefix', {msg: settingStore.settings.minEmailPrefix}),
      type: 'error',
      plain: true,
    })
    return
  }

  let email = isOneClickBind.value
    ? (domainList.length > 0 ? prefix + suffix.value : prefix)
    : (hideLoginDomain.value ? prefix : prefix + suffix.value)

  if (isOneClickBind.value) {
    email = email.toLowerCase()
  }

  if (!isEmail(email)) {
    ElMessage({
      message: t('notEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (!isOneClickBind.value && settingStore.settings.regKey === 0) {

    if (!bindForm.code) {

      ElMessage({
        message: t('emptyRegKeyMsg'),
        type: 'error',
        plain: true,
      })
      return
    }

  }

  const form = {email, oauthUserId: bindForm.oauthUserId, code: isOneClickBind.value ? '' : bindForm.code}

  bindLoading.value = true
  oauthBindUser(form).then(data => {
    saveToken(data.token)
  }).catch(() => {
    bindLoading.value = false
  })
}

const submit = () => {

  if (loginLoading.value) return

  if (!ensureAgreed('login')) return

  if (!form.email) {
    ElMessage({
      message: t('emptyEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  let email = getFullEmail(form.email);

  if (!isEmail(email)) {
    ElMessage({
      message: t('notEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (!form.password) {
    ElMessage({
      message: t('emptyPwdMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  const {loginVerify, loginVerifyOpen} = settingStore.settings
  if (needsTurnstile(loginVerify, loginVerifyOpen)) return

  const token = verifyToken
  loginLoading.value = true
  login(email, form.password, token).then(data => saveToken(data.token)).catch(res => {
    if (res.code === 400) settingStore.settings.loginVerifyOpen = true
    if (show.value === 'login' && (token || res.code === 400)) scheduleTurnstileSync()
  }).finally(() => {
    loginLoading.value = false
  })
}

async function saveToken(token) {
  localStorage.setItem('token', token)
  refreshWebsiteConfig()
  await initUser()
  const ssoState = route.query.sso_state
  if (ssoState) {
    await router.replace({path: '/sso', query: {state: String(ssoState)}})
  } else {
    await router.replace({name: 'layout'})
  }
  uiStore.showNotice()
  oauthLoading.value = false;
  bindLoading.value = false;
}

function refreshWebsiteConfig() {
  websiteConfig().then(setting => {
    settingStore.settings = setting
    settingStore.domainList = setting.domainList
    if (!suffix.value && setting.domainList.length > 0) {
      suffix.value = setting.domainList[0]
    }
    document.title = setting.title
  }).catch(e => {
    console.error(e)
  })
}


function submitRegister() {

  if (registerLoading.value) return

  if (!ensureAgreed('register')) return

  if (!registerForm.email) {
    ElMessage({
      message: t('emptyEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  console.log(registerForm.email)

  if (getEmailName(registerForm.email).length < settingStore.settings.minEmailPrefix) {
    ElMessage({
      message: t('minEmailPrefix', {msg: settingStore.settings.minEmailPrefix}),
      type: 'error',
      plain: true,
    })
    return
  }

  const email = getFullEmail(registerForm.email);

  if (!isEmail(email)) {
    ElMessage({
      message: t('notEmailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (!registerForm.password) {
    ElMessage({
      message: t('emptyPwdMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (registerForm.password.length < 6) {
    ElMessage({
      message: t('pwdLengthMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (registerForm.password !== registerForm.confirmPassword) {

    ElMessage({
      message: t('confirmPwdFailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (settingStore.settings.regKey === 0) {

    if (!registerForm.code) {

      ElMessage({
        message: t('emptyRegKeyMsg'),
        type: 'error',
        plain: true,
      })
      return
    }

  }

  if (settingStore.settings.regEmailVerify === 0) {
    const verifyEmail = (registerForm.verifyEmail || '').trim()

    if (!verifyEmail) {
      ElMessage({
        message: t('verifyEmailEmptyMsg'),
        type: 'error',
        plain: true,
      })
      return
    }

    if (!isEmail(verifyEmail)) {
      ElMessage({
        message: t('notEmailMsg'),
        type: 'error',
        plain: true,
      })
      return
    }

    if (!registerForm.emailCode || !String(registerForm.emailCode).trim()) {
      ElMessage({
        message: t('verifyCodeEmptyMsg'),
        type: 'error',
        plain: true,
      })
      return
    }
  }

  const {registerVerify, regVerifyOpen} = settingStore.settings
  if (needsTurnstile(registerVerify, regVerifyOpen)) return

  registerLoading.value = true

  const form = {
    email,
    password: registerForm.password,
    token: verifyToken,
    code: registerForm.code,
    verifyEmail: (registerForm.verifyEmail || '').trim(),
    emailCode: (registerForm.emailCode || '').trim()
  }

  register(form).then(({regVerifyOpen}) => {
    show.value = 'login'
    registerForm.email = ''
    registerForm.password = ''
    registerForm.confirmPassword = ''
    registerForm.code = ''
    registerForm.verifyEmail = ''
    registerForm.emailCode = ''
    clearCountdown()
    registerLoading.value = false
    settingStore.settings.regVerifyOpen = regVerifyOpen
    ElMessage({
      message: t('regSuccessMsg'),
      type: 'success',
      plain: true,
    })
  }).catch(res => {

    registerLoading.value = false

    if (res.code === 400) settingStore.settings.regVerifyOpen = true
    if (show.value === 'register' && (form.token || res.code === 400)) scheduleTurnstileSync()
  });
}

</script>


<style>
.el-select-dropdown__item {
  padding: 0 15px;
}

.no-autofill-pwd {
  .el-input__inner {
    -webkit-text-security: disc !important;
  }
}
</style>

<style lang="scss" scoped>

.form-wrapper {
  position: fixed;
  left: 0;
  height: 100%;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  @media (max-width: 767px) {
    width: 100%;
  }
}

.container {
  background: v-bind(loginOpacity);
  padding-left: 40px;
  padding-right: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 450px;
  height: 100%;
  border-right: 1px solid var(--login-border);
  box-shadow: var(--el-box-shadow-light);
  @media (max-width: 1024px) {
    padding: 20px 18px;
    width: 384px;
    margin-left: 18px;
  }
  @media (max-width: 767px) {
    border: 1px solid var(--login-border);
    padding: 20px 18px;
    border-radius: var(--ui-radius-lg);
    height: fit-content;
    width: 100%;
    margin-right: 18px;
    margin-left: 18px;
  }

  .btn {
    height: 36px;
    width: 100%;
    border-radius: var(--ui-radius-sm);
  }

  .form-desc {
    margin-top: 5px;
    margin-bottom: 18px;
    color: var(--form-desc-color);
  }

  .form-title {
    font-weight: bold;
    font-size: 22px !important;
  }

  .switch {
    margin-top: 20px;
    text-align: center;

    span {
      color: var(--login-switch-color);
      cursor: pointer;
    }
  }

  :deep(.el-input__wrapper) {
    border-radius: var(--ui-radius-sm);
    background: var(--el-bg-color);
  }

  .email-input :deep(.el-input__wrapper) {
    border-radius: var(--ui-radius-sm) 0 0 var(--ui-radius-sm);
    background: var(--el-bg-color);
  }

  .el-input {
    height: 38px;
    width: 100%;
    margin-bottom: 18px;

    :deep(.el-input__inner) {
      height: 36px;
    }
  }

  .verify-code-row {
    display: flex;
    gap: 8px;
    margin-bottom: 18px;

    .el-input {
      flex: 1;
      margin-bottom: 0;
    }

    .send-code-btn {
      height: 38px;
      flex-shrink: 0;
      margin-left: 0;
    }
  }
}

:deep(.el-select-dropdown__item) {
  padding: 0 10px;
}

:deep(.bind-dialog) {
  width: 400px !important;
  @media (max-width: 440px) {
    width: calc(100% - 40px) !important;
    margin-right: 20px !important;
    margin-left: 20px !important;
  }
}

.bind-container .bind-tip {
  font-size: 13px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
  margin-bottom: 12px;
}
.bind-container {
  display: grid;
  grid-template-columns: 1fr;
  gap: 15px;
}

.setting-icon {
  position: relative;
  top: 6px;
}

:deep(.el-input-group__append) {
  padding: 0 !important;
  padding-left: 8px !important;
  padding-right: 4px !important;
  background: var(--el-bg-color);
  border-radius: 0 8px 8px 0;
}

:deep(.el-button+.el-button) {
  margin: 0;
}

.auth-turnstile {
  margin-bottom: 18px;
}

.turnstile-error {
  font-size: 12px;
  color: var(--el-color-danger);
}

.select {
  position: absolute;
  right: 30px;
  width: 100px;
  opacity: 0;
  pointer-events: none;
  visibility: hidden;
}

.custom-style {
  margin-bottom: 10px;
}

.custom-style .el-segmented {
  --el-border-radius-base: 6px;
  width: 180px;
}


.oauth-loading {
  position: fixed;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--loadding-background);
  left: 0;
  z-index: 20;
  top: 0;
  width: 100%;
  height: 100%;
}

.loading-show {
  transition: all 200ms ease 200ms;
  opacity: 1;
}

.loading-hide {
  pointer-events: none;
  transition: var(--loading-hide-transition);
  opacity: 0;
}

#login-box {
  position: relative;
  background: linear-gradient(to bottom, #2980b9, #6dd5fa, #fff);
  font: 100% Arial, sans-serif;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  display: grid;
  grid-template-columns: 1fr;
}


#background-wrap {
  height: 100%;
  z-index: 0;
}

@keyframes animateCloud {
  0% {
    margin-left: -500px;
  }

  100% {
    margin-left: 100%;
  }
}

.x1 {
  animation: animateCloud 30s linear infinite;
  transform: scale(0.65);
}

.x2 {
  animation: animateCloud 15s linear infinite;
  transform: scale(0.3);
}

.x3 {
  animation: animateCloud 25s linear infinite;
  transform: scale(0.5);
}

.x4 {
  animation: animateCloud 13s linear infinite;
  transform: scale(0.4);
}

.x5 {
  animation: animateCloud 20s linear infinite;
  transform: scale(0.55);
}

.cloud {
  background: linear-gradient(to bottom, #fff 5%, #f1f1f1 100%);
  border-radius: 100px;
  box-shadow: 0 8px 5px rgba(0, 0, 0, 0.1);
  height: 120px;
  width: 350px;
  position: relative;
}

.cloud:after,
.cloud:before {
  content: "";
  position: absolute;
  background: #fff;
  z-index: -1;
}

.cloud:after {
  border-radius: 100px;
  height: 100px;
  left: 50px;
  top: -50px;
  width: 100px;
}

.cloud:before {
  border-radius: 200px;
  height: 180px;
  width: 180px;
  right: 50px;
  top: -90px;
}

</style>

<style lang="scss" scoped>
/* ===== 视觉升级：登录页品牌区与主按钮 ===== */
.brand-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 6px;

  .brand-logo {
    width: 50px;
    height: 40px;
    flex-shrink: 0;
    border-radius: 0;
    object-fit: contain;
    filter: drop-shadow(0 6px 12px var(--ui-glow-2));
  }

  .form-title {
    font-size: 24px !important;
    letter-spacing: 0.3px;
    line-height: 1.2;
  }
}

.container {
  .btn.el-button--primary {
    height: 40px;
    border: 0;
    font-weight: 600;
    letter-spacing: 0.4px;
    border-radius: var(--ui-radius-sm, 8px);
    background: linear-gradient(135deg, var(--el-color-primary-light-3), var(--el-color-primary) 45%, var(--el-color-primary-dark-2));
    box-shadow: 0 10px 22px var(--ui-glow-2);
    transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;

    &:hover {
      filter: brightness(1.05);
      transform: translateY(-1px);
      box-shadow: 0 14px 26px var(--ui-glow-3);
    }

    &:active {
      transform: translateY(0) scale(0.99);
    }
  }

  .form-desc {
    font-size: 13px;
    letter-spacing: 0.2px;
  }
}
</style>

<style lang="scss" scoped>
/* ===== 登录页：背景视频/图片铺满 + 协议勾选 ===== */
.login-bg-image,
.login-bg-video {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
}

.login-bg-video {
  object-fit: cover;
  pointer-events: none;
}

.agreement-check {
  margin: 2px 0 14px;
  text-align: left;

  :deep(.el-checkbox) {
    height: auto;
    align-items: flex-start;
    white-space: normal;
  }

  :deep(.el-checkbox__input) {
    margin-top: 2px;
  }

  :deep(.el-checkbox__label) {
    white-space: normal;
    line-height: 1.5;
    font-size: 13px;
    color: var(--form-desc-color);
  }
}

.agreement-link {
  color: var(--el-color-primary);
  cursor: pointer;
  text-decoration: none;
}

.verify-agree {
  margin: -8px 0 14px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--form-desc-color);
}
</style>

<style lang="scss">
/* 用户协议弹窗（dialog teleport 到 body，使用全局样式） */
.agreement-dialog {
  border-radius: var(--ui-radius-lg);
  max-height: 86vh;

  .el-dialog__header {
    padding: 16px 20px 8px;
  }

  .el-dialog__body {
    padding: 4px 20px 8px;
  }

  .el-dialog__footer {
    padding: 8px 20px 16px;
  }

  .agreement-head {
    display: flex;
    flex-direction: column;
    gap: 4px;
    text-align: left;
  }

  .agreement-title {
    font-size: 18px;
    font-weight: 700;
    color: var(--el-text-color-primary);
  }

  .agreement-meta {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .agreement-body {
    max-height: 56vh;
    overflow-y: auto;
    padding-right: 8px;
    text-align: left;
    color: var(--el-text-color-regular);
    font-size: 13px;
    line-height: 1.75;
  }

  .agreement-section {
    margin-bottom: 14px;
  }

  .agreement-heading {
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    margin-bottom: 4px;
  }

  .agreement-para {
    margin: 0 0 4px;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .agreement-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
}
</style>


<style lang="scss" scoped>
/* ===== 默认登录背景：纸面渐变 + 蓝色氛围光晕 + 斜向扫光带 + 细微噪点（左侧登录区保持安静） ===== */
#login-box {
  --mail-bg-seconds: 9s;
  --mail-bg-strength: 0.9;
  --mail-bg-paper: #f2f6fb;
  --mail-bg-edge: #c3daf0;
  --mail-bg-tint: #8fbde8;
  background: var(--mail-bg-paper);
}

.mail-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
  background:
    radial-gradient(110% 85% at 94% 6%, color-mix(in srgb, var(--mail-bg-tint) 58%, transparent), transparent 62%),
    radial-gradient(85% 70% at 68% 100%, color-mix(in srgb, var(--mail-bg-tint) 34%, transparent), transparent 66%),
    linear-gradient(
      112deg,
      var(--mail-bg-paper) 0%,
      var(--mail-bg-paper) 26%,
      var(--mail-bg-edge) 84%,
      var(--mail-bg-edge) 100%
    );
}

/* 缓慢漂浮的柔光球 */
.mail-bg-orb {
  position: absolute;
  top: 4vmax;
  right: -6vmax;
  width: 46vmax;
  height: 46vmax;
  border-radius: 50%;
  background: radial-gradient(
    circle at 38% 38%,
    rgba(255, 255, 255, calc(var(--mail-bg-strength) * 0.62)),
    color-mix(in srgb, var(--mail-bg-tint) 36%, transparent) 48%,
    transparent 70%
  );
  filter: blur(8px);
  animation: mail-orb-float 16s ease-in-out infinite alternate;
  will-change: transform;
}

/* 斜向扫光带：两侧带一点蓝色调，中间高光 */
.mail-bg::before {
  content: "";
  position: absolute;
  inset: -25%;
  background: linear-gradient(
    108deg,
    transparent 30%,
    color-mix(in srgb, var(--mail-bg-tint) 42%, transparent) 43%,
    rgba(255, 255, 255, calc(var(--mail-bg-strength) * 0.9)) 50%,
    color-mix(in srgb, var(--mail-bg-tint) 42%, transparent) 57%,
    transparent 70%
  );
  transform: translateX(18%);
  animation: mail-light-sweep var(--mail-bg-seconds) ease-in-out infinite;
  -webkit-mask-image: linear-gradient(90deg, transparent 22%, rgba(0, 0, 0, 0.45) 36%, black 72%);
  mask-image: linear-gradient(90deg, transparent 22%, rgba(0, 0, 0, 0.45) 36%, black 72%);
  will-change: transform;
}

/* 极轻微固定噪点，避免大面积渐变出现色带 */
.mail-bg::after {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.03;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='1' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

@keyframes mail-light-sweep {
  0%, 100% { transform: translateX(30%); }
  50% { transform: translateX(2%); }
}

@keyframes mail-orb-float {
  0% { transform: translate3d(0, 0, 0) scale(1); }
  100% { transform: translate3d(-8vmax, 6vmax, 0) scale(1.12); }
}

@media (prefers-reduced-motion: reduce) {
  .mail-bg::before,
  .mail-bg-orb {
    animation: none;
  }
}
</style>

<style lang="scss">
/* 深色主题下的默认登录背景变量（#login-box 自带同名浅色变量，需要在其上覆盖） */
html.dark #login-box {
  --mail-bg-strength: 0.5;
  --mail-bg-paper: #0b0f16;
  --mail-bg-edge: #15283d;
  --mail-bg-tint: #2e6da3;
}
</style>
