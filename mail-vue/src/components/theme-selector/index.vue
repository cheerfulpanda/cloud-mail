<template>
  <div class="theme-panel">
    <div class="theme-options" role="radiogroup" :aria-label="t('themeStyle')">
      <label
        v-for="option in themeOptions"
        :key="option.label"
        class="theme-card"
        :class="{ 'is-selected': uiStore.dark === option.dark }"
      >
        <span class="theme-preview" :class="{ 'preview-dark': option.dark }" aria-hidden="true">
          <span class="preview-sidebar"><i/><i/><i/></span>
          <span class="preview-main"><i/><i/><i/></span>
        </span>
        <span class="theme-caption">
          <span>{{ t(option.label) }}</span>
          <input
            type="radio"
            :name="groupName"
            :value="option.dark"
            :checked="uiStore.dark === option.dark"
            @change="changeDark(option.dark)"
          >
        </span>
      </label>
    </div>

    <div class="custom-style">
      <div class="custom-head">
        <span class="custom-title">{{ t('customStyle') }}</span>
        <span class="custom-desc">{{ t('customStyleDesc') }}</span>
      </div>

      <div class="custom-row">
        <div class="custom-label">{{ t('accentColor') }}</div>
        <div class="accent-picker" role="radiogroup" :aria-label="t('accentColor')">
          <button
            v-for="preset in accentPresets"
            :key="preset.key"
            type="button"
            class="accent-dot"
            :class="{ 'is-active': normalizedAccent === preset.color }"
            :style="{ '--dot-color': preset.color }"
            :aria-label="preset.key"
            :aria-checked="normalizedAccent === preset.color"
            role="radio"
            @click="selectAccent(preset.color)"
          >
            <Icon v-if="normalizedAccent === preset.color" icon="cm:check" width="15" height="15"/>
          </button>
          <label class="accent-custom" :class="{ 'is-active': isCustomAccent }" :title="t('customAccent')">
            <input
              type="color"
              :value="normalizedAccent"
              :aria-label="t('customAccent')"
              @input="selectAccent($event.target.value)"
            >
            <Icon icon="cm:sparkle" width="16" height="16"/>
          </label>
        </div>
      </div>

      <div class="custom-row">
        <div class="custom-label">{{ t('cornerRadius') }}</div>
        <div class="radius-picker" role="radiogroup" :aria-label="t('cornerRadius')">
          <button
            v-for="option in radiusOptions"
            :key="option.key"
            type="button"
            class="radius-option"
            :class="{ 'is-active': normalizedRadius === option.value }"
            role="radio"
            :aria-checked="normalizedRadius === option.value"
            :style="{ '--radius-demo': option.value + 'px' }"
            @click="selectRadius(option.value)"
          >
            <span class="radius-demo" aria-hidden="true"></span>
            <span>{{ t(option.label) }}</span>
          </button>
        </div>
      </div>

      <div class="custom-row">
        <div class="custom-label">{{ t('fontSize') }}</div>
        <div class="radius-picker" role="radiogroup" :aria-label="t('fontSize')">
          <button
            v-for="option in fontOptions"
            :key="option.key"
            type="button"
            class="radius-option"
            :class="{ 'is-active': normalizedFont === option.value }"
            role="radio"
            :aria-checked="normalizedFont === option.value"
            @click="selectFont(option.value)"
          >
            <span class="font-demo" :style="{ fontSize: (12 * option.value) + 'px' }">Aa</span>
            <span>{{ t(option.label) }}</span>
          </button>
        </div>
      </div>

      <div class="custom-row">
        <div class="custom-label">{{ t('glowSettings') }}</div>
        <div class="glow-options">
          <div class="glow-item">
            <span class="glow-text">
              <span class="glow-name">{{ t('glowOverall') }}</span>
              <span class="glow-desc">{{ t('glowOverallDesc') }}</span>
            </span>
            <el-switch :model-value="uiStore.glow" size="small" @change="toggleGlow"/>
          </div>
          <div class="glow-item" :class="{ 'is-disabled': !uiStore.glow }">
            <span class="glow-text">
              <span class="glow-name">{{ t('asideGlow') }}</span>
              <span class="glow-desc">{{ t('asideGlowDesc') }}</span>
            </span>
            <el-switch :model-value="uiStore.asideGlow && uiStore.glow" :disabled="!uiStore.glow" size="small" @change="toggleAsideGlow"/>
          </div>
        </div>
      </div>

      <div class="custom-preview" aria-hidden="true">
        <span class="preview-bubble me">{{ t('customPreviewMe') }}</span>
        <span class="preview-bubble other">{{ t('customPreviewOther') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import {computed, useId} from 'vue'
import {useI18n} from 'vue-i18n'
import {Icon} from '@iconify/vue'
import {useUiStore} from '@/store/ui.js'
import {
  ACCENT_PRESETS,
  FONT_SCALE_OPTIONS,
  normalizeAccent,
  normalizeFontScale,
  normalizeRadius,
  RADIUS_OPTIONS,
  applyAccent,
  applyFontScale,
  applyGlow,
  applyRadius
} from '@/utils/theme.js'

const {t} = useI18n()
const uiStore = useUiStore()
const groupName = useId()
const themeOptions = [
  {label: 'lightTheme', dark: false},
  {label: 'darkTheme', dark: true},
]

const accentPresets = ACCENT_PRESETS
const radiusOptions = [
  {key: 'sharp', value: RADIUS_OPTIONS[0].value, label: 'radiusSharp'},
  {key: 'standard', value: RADIUS_OPTIONS[1].value, label: 'radiusStandard'},
  {key: 'soft', value: RADIUS_OPTIONS[2].value, label: 'radiusSoft'},
]
const fontOptions = [
  {key: 'small', value: FONT_SCALE_OPTIONS[0].value, label: 'fontSmall'},
  {key: 'standard', value: FONT_SCALE_OPTIONS[1].value, label: 'fontStandard'},
  {key: 'large', value: FONT_SCALE_OPTIONS[2].value, label: 'fontLarge'},
  {key: 'xlarge', value: FONT_SCALE_OPTIONS[3].value, label: 'fontXLarge'},
]

const normalizedAccent = computed(() => normalizeAccent(uiStore.accentColor))
const normalizedRadius = computed(() => normalizeRadius(uiStore.radius))
const normalizedFont = computed(() => normalizeFontScale(uiStore.fontScale))
const isCustomAccent = computed(() => !ACCENT_PRESETS.some(p => p.color === normalizedAccent.value))

function changeDark(nextIsDark) {
  if (nextIsDark === uiStore.dark) return

  const root = document.documentElement
  root.classList.toggle('dark', nextIsDark)
  const isMobile = !window.matchMedia("(pointer: fine) and (hover: hover)").matches
  document.getElementById('theme-color-meta')?.setAttribute(
    'content',
    nextIsDark ? (isMobile ? '#141414' : '#000000') : (isMobile ? '#F1F1F1' : '#F1F1F1')
  )
  uiStore.dark = nextIsDark
}

function selectAccent(color) {
  const value = normalizeAccent(color)
  uiStore.accentColor = value
  applyAccent(value)
}

function selectRadius(value) {
  const radius = normalizeRadius(value)
  uiStore.radius = radius
  applyRadius(radius)
}

function selectFont(value) {
  const scale = normalizeFontScale(value)
  uiStore.fontScale = scale
  applyFontScale(scale)
}

function toggleGlow(value) {
  uiStore.glow = !!value
  applyGlow(uiStore.glow, uiStore.asideGlow)
}

function toggleAsideGlow(value) {
  uiStore.asideGlow = !!value
  applyGlow(uiStore.glow, uiStore.asideGlow)
}
</script>

<style scoped lang="scss">
.theme-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  max-width: 460px;
}

.theme-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 180px));
  gap: 16px;
  width: 100%;
  max-width: 376px;
}

.theme-card {
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  cursor: pointer;

  &:hover,
  &.is-selected {
    border-color: var(--el-color-primary);
  }

  &.is-selected {
    box-shadow: 0 0 0 1px var(--el-color-primary);
  }

  &:has(input:focus-visible) {
    outline: 2px solid var(--el-color-primary);
    outline-offset: 3px;
  }
}

.theme-preview {
  display: flex;
  aspect-ratio: 1.6;
  overflow: hidden;
  border: 1px solid #dfe1e5;
  border-radius: 4px;
  background: #ffffff;

  i {
    display: block;
    height: 6px;
    border-radius: 2px;
    background: #e2e4e8;
  }

  .preview-sidebar {
    display: grid;
    align-content: start;
    gap: 8px;
    width: 28%;
    padding: 12px 6px;
    background: #f0f1f3;

    i:first-child {
      background: var(--el-color-primary-light-5);
    }
  }

  .preview-main {
    display: grid;
    flex: 1;
    align-content: start;
    gap: 12px;
    padding: 12px;

    i:first-child {
      width: 55%;
    }
  }

  &.preview-dark {
    background: #202124;
    border-color: #45474b;

    i {
      background: #505359;
    }

    .preview-sidebar {
      background: #303236;

      i:first-child {
        background: var(--el-color-primary);
      }
    }
  }
}

.theme-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 32px;
  padding-top: 4px;
  font-size: 14px;
  color: var(--el-text-color-primary);

  input {
    flex-shrink: 0;
    margin: 0;
    accent-color: var(--el-color-primary);
    cursor: pointer;
  }
}

.custom-style {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border-radius: var(--ui-radius-lg);
  border: 1px solid var(--el-border-color-lighter);
  background: linear-gradient(160deg, var(--el-fill-color-lighter), var(--el-bg-color));
}

.custom-head {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;

  .custom-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .custom-desc {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

.custom-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.custom-label {
  font-size: 13px;
  color: var(--el-text-color-regular);
}

.accent-picker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.accent-dot {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 50%;
  background: var(--dot-color);
  color: #fff;
  cursor: pointer;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.35);
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-1px) scale(1.06);
  }

  &.is-active {
    box-shadow: 0 0 0 2px var(--el-bg-color), 0 0 0 4px var(--dot-color);
  }
}

.accent-custom {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px dashed var(--el-border-color);
  color: var(--el-text-color-secondary);
  cursor: pointer;
  background: var(--el-bg-color);

  &.is-active {
    border-style: solid;
    border-color: var(--el-color-primary);
    color: var(--el-color-primary);
  }

  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
}

.radius-picker {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.radius-option {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid var(--el-border-color);
  background: var(--el-bg-color);
  color: var(--el-text-color-regular);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.15s ease;

  .radius-demo {
    width: 16px;
    height: 16px;
    border-radius: var(--radius-demo);
    border: 2px solid currentColor;
    background: var(--ui-accent-soft);
  }

  &:hover {
    border-color: var(--el-color-primary-light-5);
  }

  &.is-active {
    color: var(--el-color-primary);
    border-color: var(--el-color-primary);
    background: var(--ui-accent-soft);
  }
}

.custom-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 4px;

  .preview-bubble {
    padding: 8px 12px;
    font-size: 12px;
    color: var(--el-text-color-primary);
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: var(--ui-radius);
    box-shadow: var(--ui-shadow-sm);
  }

  .preview-bubble.me {
    color: #fff;
    border-color: transparent;
    background: linear-gradient(135deg, var(--el-color-primary), var(--el-color-primary-dark-2));
  }


}

.font-demo {
  display: inline-flex;
  align-items: baseline;
  justify-content: center;
  min-width: 22px;
  font-weight: 700;
  line-height: 1;
}

.glow-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.glow-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 12px;
  border-radius: var(--ui-radius-sm);
  border: 1px solid var(--el-border-color-lighter);
  background: var(--el-bg-color);

  &.is-disabled {
    opacity: 0.55;
  }

  .glow-text {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .glow-name {
    font-size: 13px;
    color: var(--el-text-color-primary);
  }

  .glow-desc {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}
</style>
