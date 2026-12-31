import {defineConfig, loadEnv} from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import {ElementPlusResolver} from 'unplugin-vue-components/resolvers'
import {VitePWA} from 'vite-plugin-pwa';

// 把样式里写死的 px 字号统一包一层 var(--ui-font-scale, 1)，
// 这样「字体大小」设置只需要改一个 CSS 变量，全站（含 Element Plus）字号都会跟着缩放。
const fontScalePlugin = () => ({
    postcssPlugin: 'cm-font-scale',
    Declaration(decl) {
        // font-size 声明，以及 --el-font-size-* / --el-menu-item-font-size 这类字号变量
        const isFontProp = decl.prop === 'font-size'
        const isFontVar = decl.prop.startsWith('--') && /font-size/i.test(decl.prop)
        if (!isFontProp && !isFontVar) return
        const value = String(decl.value || '').trim()
        const matched = /^(\d+(?:\.\d+)?)px$/.exec(value)
        if (!matched) return
        const px = parseFloat(matched[1])
        if (px < 8) return
        decl.value = `calc(${value} * var(--ui-font-scale, 1))`
    }
})
fontScalePlugin.postcss = true

export default defineConfig(({mode}) => {
    const env = loadEnv(mode, process.cwd(), 'VITE')
    return {
        server: {
            host: true,
            port: 3001,
            hmr: true,
        },
        base: env.VITE_STATIC_URL || '/',
        plugins: [vue(),
            VitePWA({
                injectRegister: 'script-defer',
                manifest: {
                    name: env.VITE_PWA_NAME,
                    short_name: env.VITE_PWA_NAME,
                    background_color: '#FFFFFF',
                    theme_color: '#FFFFFF',
                    icons: [
                        {
                            src: 'mail-pwa.png',
                            sizes: '192x192',
                            type: 'image/png',
                        }
                    ],
                },
                workbox: {
                    disableDevLogs: true,
                    globPatterns: [],
                    runtimeCaching: [],
                    navigateFallback: null,
                    cleanupOutdatedCaches: true,
                }
            }),
            AutoImport({
                resolvers: [ElementPlusResolver()],
            }),
            Components({
                resolvers: [ElementPlusResolver()],
            })
        ],
        css: {
            postcss: {
                plugins: [fontScalePlugin()]
            }
        },
        resolve: {
            alias: {
                '@': path.resolve(__dirname, 'src')
            }
        },
        build: {
            target: 'es2022',
            outDir: env.VITE_OUT_DIR || 'dist',
            emptyOutDir: true,
            assetsInclude: ['**/*.json']
        }
    }
})
