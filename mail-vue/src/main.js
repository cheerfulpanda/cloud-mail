import {useAccountStore} from '@/store/account.js'
import {useEmailStore} from '@/store/email.js'
import {createApp, watch} from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import { init } from '@/init/init.js';
import { createPinia } from 'pinia';
import piniaPersistedState from 'pinia-plugin-persistedstate';
import 'element-plus/theme-chalk/dark/css-vars.css';
import 'nprogress/nprogress.css';
import perm from "@/perm/perm.js";
const pinia = createPinia().use(piniaPersistedState)
import i18n from "@/i18n/index.js";
import {initDevice} from "@/composables/useDevice.js";
import {applyCustomTheme, applyThemeMode} from "@/utils/theme.js";
import {useUiStore} from "@/store/ui.js";
import {reloadForNewVersion} from "@/utils/chunk-reload.js";
initDevice()
// 新版本部署后旧页面懒加载分包 404 时自动刷新一次，避免白屏
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  reloadForNewVersion()
})
const app = createApp(App).use(pinia)
// 自定义风格在挂载前就生效，避免首屏闪烁。
const uiStore = useUiStore()
// 外观模式（浅色/深色/跟随系统）：老版本只有 dark 布尔值，这里做一次兼容迁移。
if (!['light', 'dark', 'system'].includes(uiStore.themeMode)) {
  uiStore.themeMode = uiStore.dark ? 'dark' : 'light'
}
const syncThemeMode = () => {
  uiStore.dark = applyThemeMode(uiStore.themeMode)
}
syncThemeMode()
watch(() => uiStore.themeMode, syncThemeMode, {flush: 'sync'})
const schemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
schemeQuery.addEventListener?.('change', () => {
  if (uiStore.themeMode === 'system') syncThemeMode()
})
const themeOf = () => ({accent: uiStore.accentColor, radius: uiStore.radius, glow: uiStore.glow, asideGlow: uiStore.asideGlow, fontScale: uiStore.fontScale, dark: uiStore.dark})
applyCustomTheme(themeOf())
watch(() => [uiStore.accentColor, uiStore.radius, uiStore.glow, uiStore.asideGlow, uiStore.fontScale, uiStore.dark], () => {
  applyCustomTheme(themeOf())
}, {flush: 'sync'})
await init()
watch(() => useAccountStore().currentAccountId, () => useEmailStore().clearDetails(), {flush: 'sync'})
app.use(router).use(i18n).directive('perm',perm)
app.config.devtools = true;

app.mount('#app');
