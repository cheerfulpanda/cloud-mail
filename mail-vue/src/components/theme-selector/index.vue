<template>
  <div class="theme-panel">
    <div class="theme-options" role="radiogroup" :aria-label="t('themeStyle')">
      <label
        v-for="option in themeOptions"
        :key="option.key"
        class="theme-card"
        :class="{ 'is-selected': uiStore.themeMode === option.key }"
      >
        <span class="theme-preview" :class="'preview-' + option.key" aria-hidden="true">
          <span class="preview-sidebar"><i/><i/><i/></span>
          <span class="preview-main"><i/><i/><i/></span>
        </span>
        <span class="theme-caption">
          <span>{{ t(option.label) }}</span>
          <input
            type="radio"
            :name="groupName"
            :value="option.key"
            :checked="uiStore.themeMode === option.key"
            @change="selectThemeMode(option.key)"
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
        <div class="font-slider">
          <el-slider
            :model-value="normalizedFont"
            :min="FONT_SCALE_MIN"
            :max="FONT_SCALE_MAX"
            :step="FONT_SCALE_STEP"
            show-stops
            :marks="fontMarks"
            :show-tooltip="false"
            @input="selectFont"
          />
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
  FONT_SCALE_MAX,
  FONT_SCALE_MIN,
  FONT_SCALE_STEP,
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
  {key: 'light', label: 'lightTheme'},
  {key: 'dark', label: 'darkTheme'},
  {key: 'system', label: 'followSystem'},
]

const accentPresets = ACCENT_PRESETS
const radiusOptions = [
  {key: 'sharp', value: RADIUS_OPTIONS[0].value, label: 'radiusSharp'},
  {key: 'standard', value: RADIUS_OPTIONS[1].value, label: 'radiusStandard'},
  {key: 'soft', value: RADIUS_OPTIONS[2].value, label: 'radiusSoft'},
]
const fontMarks = computed(() => ({
  [FONT_SCALE_MIN]: t('fontSmall'),
  [1]: t('fontStandard'),
  [FONT_SCALE_MAX]: t('fontLarge'),
}))

const normalizedAccent = computed(() => normalizeAccent(uiStore.accentColor))
const normalizedRadius = computed(() => normalizeRadius(uiStore.radius))
const normalizedFont = computed(() => normalizeFontScale(uiStore.fontScale))
const isCustomAccent = computed(() => !ACCENT_PRESETS.some(p => p.color === normalizedAccent.value))

function selectThemeMode(mode) {
  if (uiStore.themeMode === mode) return
  // 实际深浅色与 class 切换由 main.js 统一监听 themeMode 处理（含跟随系统）
  uiStore.themeMode = mode
}

function selectAccent(color) {
  const value = normalizeAccent(color)
  uiStore.accentColor = value
  applyAccent(value, uiStore.dark)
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
  max-width: 540px;
}

.theme-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 168px));
  gap: 16px;
  width: 100%;
  max-width: 540px;
}

.theme-card {
  min-width: 0;
  padding: 8px;
  border: 1px solid var(--el-border-color);
  border-radius: var(--ui-radius-sm);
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
  border-radius: var(--ui-radius-sm);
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

  &.preview-system {
    background: linear-gradient(100deg, #ffffff 0 50%, #202124 50% 100%);
    border-color: #c9ccd1;

    .preview-sidebar,
    .preview-main {
      background: transparent;
    }

    i {
      background: #b9bfc9;
    }

    .preview-sidebar i:first-child {
      background: var(--el-color-primary);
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
  border-radius: var(--ui-radius);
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

.font-slider {
  padding: 6px 10px 40px;

  :deep(.el-slider) {
    --el-slider-height: 4px;
    --el-slider-button-size: 16px;
    --el-slider-runway-bg-color: var(--el-fill-color-darker);
  }

  :deep(.el-slider__runway) {
    height: 4px;
    border-radius: 999px;
  }

  :deep(.el-slider__bar) {
    height: 4px;
    border-radius: 999px;
    background: var(--el-color-primary);
  }

  :deep(.el-slider__button) {
    width: 16px;
    height: 16px;
    border: 2px solid var(--el-color-primary);
    background: #ffffff;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.22);
  }

  :deep(.el-slider__button-wrapper) {
    top: -17px;
  }

  :deep(.el-slider__stop) {
    width: 6px;
    height: 6px;
    top: 5px;
    transform: translateX(-50%);
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-darker);
  }

  :deep(.el-slider__marks) {
    top: 0;
  }

  :deep(.el-slider__marks-text) {
    margin-top: 26px;
    font-size: 13px;
    color: var(--el-text-color-regular);
    white-space: nowrap;
  }

  :deep(.el-slider__marks-text:first-of-type) {
    transform: translateX(0);
  }

  :deep(.el-slider__marks-text:last-of-type) {
    transform: translateX(-100%);
  }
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
