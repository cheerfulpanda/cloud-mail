<template>
  <el-container class="layout" :class="[isMobile ? 'layout-mobile' : 'layout-pc', { 'has-tab': phone && route.name !== 'content' }]">
    <el-aside
        class="aside"
        :class="[uiStore.asideShow ? 'aside-show' : 'el-aside-hide', { 'aside-rail': uiStore.asideCollapsed && !phone }]">
      <Aside />
    </el-aside>
    <div
        :class="(uiStore.asideShow && isMobile)? 'overlay-show':'overlay-hide'"
        @click="uiStore.asideShow = false"
    ></div>
    <el-container class="main-container">
      <el-main>
        <el-header>
            <Header />
        </el-header>
        <Main />
      </el-main>
    </el-container>
  </el-container>
  <MobileTab v-if="phone && route.name !== 'content'" />
  <writer ref="writerRef" />
</template>

<script setup>
import Aside from '@/layout/aside/index.vue'
import Header from '@/layout/header/index.vue'
import Main from '@/layout/main/index.vue'
import MobileTab from '@/layout/mobile-tab/index.vue'
import { ref, onMounted, watch } from 'vue'
import {useRoute} from 'vue-router'
import {useMediaQuery} from '@vueuse/core'
import {useUiStore} from "@/store/ui.js";
import {useDevice} from "@/composables/useDevice.js";
import writer from '@/layout/write/index.vue'

const uiStore = useUiStore();
const route = useRoute()
const writerRef = ref({})
const isMobile = useMediaQuery('(max-width: 1024px)')
// 设备识别：手机端走独立的底部导航与阅读操作条
const {isMobile: phone} = useDevice()
watch(isMobile, mobile => {
  uiStore.asideShow = !mobile
}, {immediate: true})
// 手机端切换页面后自动收起侧边抽屉，避免遮挡内容。
watch(() => route.fullPath, () => {
  if (phone.value) uiStore.asideShow = false
})

onMounted(() => {
  uiStore.writerRef = writerRef
})
</script>

<style lang="scss" scoped>
.el-aside-hide {
  position: fixed;
  left: 0;
  height: 100%;
  z-index: 100;
  transform: translateX(-100%);
  transition: all 100ms ease;
}

.aside-show {
  -webkit-box-shadow: var(--aside-right-border);
  box-shadow: var(--aside-right-border);
  transform: translateX(0);
  transition: all 100ms ease;
  z-index: 101;
  @media (max-width: 1025px) {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 101;
    height: 100%;
    background: var(--el-bg-color);
  }
}

.el-aside {
  width: auto;
  transition: all 100ms ease;
}

.layout {
  height: 100%;
  position: fixed;
  width: 100%;
  top: 0;
  left: 0;
  overflow: hidden;
}

.main-container {
  --account-panel-width: 260px;
  --mail-checkbox-width: 49px;
  --mail-star-width: 40px;
  --mail-sender-width: 240px;
  --mail-subject-padding: 5px;
  min-height: 100%;
  background: var(--el-bg-color);
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.el-main {
  padding: 0;
}

.el-header {
  background: var(--el-bg-color);
  border-bottom: solid 1px var(--el-border-color);
  padding: 0 0 0 0;
  @media (max-width: 767px) {
    height: 50px;
  }
}

.overlay-show {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.4);
  z-index: 99;
  transition: all 0.3s;
}

.overlay-hide {
  display: flex;
  pointer-events: none;
  opacity: 0;
}
</style>

<style lang="scss" scoped>
/* ===== 视觉升级：顶栏毛玻璃 ===== */
.el-header {
  background: color-mix(in srgb, var(--el-bg-color) 86%, transparent);
  backdrop-filter: saturate(180%) blur(14px);
  -webkit-backdrop-filter: saturate(180%) blur(14px);
  border-bottom: 1px solid var(--el-border-color-lighter);
}
</style>

<style lang="scss" scoped>
/* 侧栏收起时 el-aside 固定占用图标栏宽度；悬停展开时同步加宽，主内容区自动让出显示范围 */
.el-aside.aside-rail {
  width: 78px;
  flex-shrink: 0;
  overflow: visible;
}

.el-aside.aside-rail:has(.aside-root.is-hovered) {
  width: 260px;
}

.el-aside {
  transition: width 0.24s cubic-bezier(0.22, 0.61, 0.36, 1);
}

.el-aside {
  overflow: visible;
}

.aside-show {
  overflow: visible;
}
</style>
