// 自定义风格：主色调（含 Element Plus 派生色阶）与界面圆角。
// 通过 CSS 变量下发到 :root，所有组件与 Element Plus 组件共同生效。
export const ACCENT_PRESETS = [
    {key: 'sky', color: '#1890ff'},
    {key: 'indigo', color: '#5b6cff'},
    {key: 'violet', color: '#8b5cf6'},
    {key: 'rose', color: '#f43f5e'},
    {key: 'amber', color: '#f59e0b'},
    {key: 'mint', color: '#10b981'},
    {key: 'teal', color: '#0d9488'},
    {key: 'slate', color: '#475569'}
]

export const DEFAULT_ACCENT = '#1890ff'
export const DEFAULT_RADIUS = 10
export const DEFAULT_FONT_SCALE = 1

export const RADIUS_OPTIONS = [
    {key: 'sharp', value: 2},
    {key: 'standard', value: 10},
    {key: 'soft', value: 16}
]

export const FONT_SCALE_MIN = 0.9
export const FONT_SCALE_MAX = 1.3
export const FONT_SCALE_STEP = 0.1

export const FONT_SCALE_OPTIONS = [
    {key: 'small', value: 0.9},
    {key: 'standard', value: 1},
    {key: 'large', value: 1.1},
    {key: 'xlarge', value: 1.2}
]

function parseHex(hex) {
    let value = String(hex || '').trim().replace('#', '')
    if (value.length === 3) {
        value = value.split('').map(ch => ch + ch).join('')
    }
    if (!/^[0-9a-fA-F]{6}$/.test(value)) return null
    return {
        r: parseInt(value.slice(0, 2), 16),
        g: parseInt(value.slice(2, 4), 16),
        b: parseInt(value.slice(4, 6), 16)
    }
}

function toHex({r, g, b}) {
    const h = n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')
    return '#' + h(r) + h(g) + h(b)
}

// 与 Element Plus 一致的混色规则：浅色与白色混合，深色与黑色混合。
function mix(base, target, weight) {
    return toHex({
        r: base.r * (1 - weight) + target.r * weight,
        g: base.g * (1 - weight) + target.g * weight,
        b: base.b * (1 - weight) + target.b * weight
    })
}

export function normalizeAccent(color) {
    return parseHex(color) ? toHex(parseHex(color)) : DEFAULT_ACCENT
}

export function normalizeRadius(radius) {
    const num = Number(radius)
    if (!Number.isFinite(num)) return DEFAULT_RADIUS
    return Math.max(0, Math.min(24, Math.round(num)))
}

export function applyAccent(color, dark = false) {
    const rgb = parseHex(color)
    if (!rgb) return
    const root = document.documentElement.style
    const base = normalizeAccent(color)
    const white = {r: 255, g: 255, b: 255}
    const black = {r: 0, g: 0, b: 0}
    const deep = {r: 20, g: 20, b: 20}
    // 浅色向白色混合；深色与 Element Plus 暗色主题一致，向深色底混合，避免深色下 hover/浅色块发白
    const lightMixer = dark ? deep : white
    root.setProperty('--el-color-primary', base)
    root.setProperty('--el-color-primary-light-3', mix(rgb, lightMixer, 0.3))
    root.setProperty('--el-color-primary-light-5', mix(rgb, lightMixer, 0.5))
    root.setProperty('--el-color-primary-light-7', mix(rgb, lightMixer, 0.7))
    root.setProperty('--el-color-primary-light-8', mix(rgb, lightMixer, 0.8))
    root.setProperty('--el-color-primary-light-9', mix(rgb, lightMixer, 0.9))
    root.setProperty('--el-color-primary-dark-2', dark ? mix(rgb, white, 0.2) : mix(rgb, black, 0.2))
    root.setProperty('--ui-accent', base)
    root.setProperty('--ui-accent-soft', `color-mix(in srgb, ${base} 14%, transparent)`)
    root.setProperty('--ui-accent-ring', `color-mix(in srgb, ${base} 35%, transparent)`)
}

export function applyRadius(radius) {
    const value = normalizeRadius(radius)
    const root = document.documentElement.style
    root.setProperty('--ui-radius', `${value}px`)
    root.setProperty('--ui-radius-sm', `${Math.max(2, Math.round(value * 0.6))}px`)
    root.setProperty('--ui-radius-lg', `${Math.min(28, Math.round(value * 1.6))}px`)
}

export function normalizeFontScale(scale) {
    const num = Number(scale)
    if (!Number.isFinite(num)) return DEFAULT_FONT_SCALE
    return Math.round(Math.max(0.8, Math.min(1.4, num)) * 100) / 100
}

// 光效开关：glow 总开关；asideGlow 单独控制侧边栏背景光。
// 外观模式：light / dark / system（跟随系统 prefers-color-scheme）
export const THEME_MODES = ['light', 'dark', 'system']

export function resolveDark(mode) {
    if (mode === 'system') {
        return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return mode === 'dark'
}

export function applyThemeMode(mode) {
    const dark = resolveDark(mode)
    document.documentElement.classList.toggle('dark', dark)
    const isMobile = !window.matchMedia('(pointer: fine) and (hover: hover)').matches
    document.getElementById('theme-color-meta')?.setAttribute(
        'content',
        dark ? (isMobile ? '#141414' : '#000000') : '#F1F1F1'
    )
    return dark
}

export function applyGlow(glow = true, asideGlow = true) {
    const root = document.documentElement
    root.classList.toggle('glow-off', !glow)
    root.classList.toggle('aside-glow-off', !glow || !asideGlow)
}

// 字体缩放：写入 --ui-font-scale，构建时已把 px 字号转换为 calc(Npx * var(--ui-font-scale))。
export function applyFontScale(scale) {
    document.documentElement.style.setProperty('--ui-font-scale', String(normalizeFontScale(scale)))
}

export function applyCustomTheme({accent, radius, glow, asideGlow, fontScale, dark} = {}) {
    if (accent !== undefined) applyAccent(accent, !!dark)
    if (radius !== undefined) applyRadius(radius)
    if (glow !== undefined || asideGlow !== undefined) {
        applyGlow(glow ?? true, asideGlow ?? true)
    }
    if (fontScale !== undefined) applyFontScale(fontScale)
}
