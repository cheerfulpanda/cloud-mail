import {computed, readonly, ref} from 'vue'

// 设备识别：PC 端（鼠标/触控板 + 宽屏）与手机端（窄屏/触屏）走两套操作逻辑。
// - 判定结果会写到 <html data-device="pc|mobile"> 与 body class 上，供样式与脚本共同使用。
// - 手机端：视口宽度 <= 768px，或（触屏设备且视口 <= 1024px）。
const MOBILE_QUERY = '(max-width: 768px), (hover: none) and (pointer: coarse) and (max-width: 1024px)'

const isMobileState = ref(false)
const isTouchState = ref(false)
let mediaQuery = null
let initialized = false

function detect() {
    if (typeof window === 'undefined') return false
    const isTouch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
    isTouchState.value = isTouch
    if (window.matchMedia(MOBILE_QUERY).matches) return true
    return false
}

function apply() {
    const mobile = detect()
    isMobileState.value = mobile
    const root = document.documentElement
    root.dataset.device = mobile ? 'mobile' : 'pc'
    root.classList.toggle('device-mobile', mobile)
    root.classList.toggle('device-pc', !mobile)
    document.body?.classList.toggle('device-mobile', mobile)
    document.body?.classList.toggle('device-pc', !mobile)
}

export function initDevice() {
    if (initialized || typeof window === 'undefined') return
    initialized = true
    apply()
    mediaQuery = window.matchMedia(MOBILE_QUERY)
    const onChange = () => apply()
    if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', onChange)
    } else {
        mediaQuery.addListener(onChange)
    }
    window.addEventListener('orientationchange', onChange)
    window.addEventListener('resize', onChange)
}

export function useDevice() {
    if (!initialized) initDevice()
    const isMobile = computed(() => isMobileState.value)
    const isPC = computed(() => !isMobileState.value)
    const isTouch = readOnly(isTouchState)
    const device = computed(() => (isMobileState.value ? 'mobile' : 'pc'))
    return {isMobile, isPC, isTouch, device}
}
