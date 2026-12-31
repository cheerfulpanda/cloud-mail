<template>
  <div class="aside-root"
       :class="{ 'is-collapsed': showRail, 'is-hovered': collapsed && hoverOpen }"
       @mouseenter="onAsideEnter"
       @mouseleave="onAsideLeave">
  <el-scrollbar class="scroll">
    <div>
      <div class="title" :class="{ 'title-display': titleUsesDisplayFont }">
        <img class="logo" :src="logoUrl" alt="" />
        <div>{{settingStore.settings.title}}</div>
      </div>
      <button class="compose-bar" type="button" @click="openCompose">
        <Icon icon="cm:compose" width="21" height="21" />
        <span>{{ $t('compose') }}</span>
      </button>
      <el-menu :collapse="false" text-color="#fff" active-text-color="#fff" style="margin-top: 6px">
        <el-menu-item @click="router.push({name: 'email'})" index="email"
                      :class="route.meta.name === 'email' ? 'choose-item' : ''">
          <Icon icon="cm:inbox" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('inbox')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'send'})" index="send"
                      :class="route.meta.name === 'send' ? 'choose-item' : ''">
          <Icon icon="cm:send" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('sent')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'draft'})" index="draft"
                      :class="route.meta.name === 'draft' ? 'choose-item' : ''">
          <Icon icon="cm:draft" width="20" height="20" />
          <span class="menu-name" style="margin-left: 17px">{{$t('drafts')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'star'})" index="star"
                      :class="route.meta.name === 'star' ? 'choose-item' : ''">
          <Icon icon="cm:star" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('starred')}}</span>
        </el-menu-item>
        <button class="el-menu-item more-toggle" type="button"
                :aria-expanded="moreOpen" aria-controls="more-menu" @click="moreOpen = !moreOpen">
          <Icon class="chevron" :class="{ 'is-open': moreOpen }" icon="cm:chevron-down" width="15" height="15" aria-hidden="true" />
          <span class="menu-name">{{ $t(moreOpen ? 'collapse' : 'more') }}</span>
        </button>
        <div id="more-menu" v-show="moreOpen">
          <el-menu-item @click="router.push({name: 'trash'})" index="trash"
                        :class="route.meta.name === 'trash' ? 'choose-item' : ''">
            <Icon icon="cm:trash" width="20" height="20" />
            <span class="menu-name" style="margin-left: 17px">{{$t('trash')}}</span>
          </el-menu-item>
          <el-menu-item @click="router.push({name: 'setting'})" index="setting"
                        :class="route.meta.name === 'setting' ? 'choose-item' : ''">
            <Icon icon="cm:settings" width="20" height="20" />
            <span class="menu-name" style="margin-left: 16px">{{$t('settings')}}</span>
          </el-menu-item>
        </div>
        <div class="folder-row folder-heading">
          <button class="el-menu-item more-toggle" type="button" :aria-expanded="foldersOpen"
                  aria-controls="folder-menu" @click="foldersOpen = !foldersOpen">
            <Icon class="chevron" :class="{ 'is-open': foldersOpen }" icon="cm:chevron-down" width="15" height="15" aria-hidden="true" />
            <span class="menu-name">{{ $t('folders') }}</span>
          </button>
          <button class="folder-action" type="button" :aria-label="$t('newFolder')" :title="$t('newFolder')"
                  :disabled="busy" @click="uiStore.openFolderEditor()">
            <Icon icon="cm:folder-plus" width="19" height="19" />
          </button>
        </div>
        <div id="folder-menu" v-show="foldersOpen">
          <div v-for="(item, index) in emailStore.folders" :key="item.folderId" class="folder-row">
            <el-menu-item :index="'folder-' + item.folderId" :class="{'choose-item': currentId === item.folderId}"
                          @click="router.push(folderRoute(item.name))">
              <Icon icon="cm:folder" width="19" height="19" />
              <span class="menu-name folder-name">{{ item.name }}</span>
            </el-menu-item>
            <el-dropdown trigger="click" placement="bottom-end" @command="folderCommand(item, $event)">
              <button type="button" class="folder-action" :disabled="busy" :aria-label="$t('folderActions', {name: item.name})">
                <Icon icon="cm:more" width="18" height="18" />
              </button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit">{{ $t('editFolder') }}</el-dropdown-item>
                  <el-dropdown-item command="up" :disabled="index === 0">{{ $t('moveUp') }}</el-dropdown-item>
                  <el-dropdown-item command="down" :disabled="index === emailStore.folders.length - 1">{{ $t('moveDown') }}</el-dropdown-item>
                  <el-dropdown-item command="delete" divided>
                    <span class="delete-folder">{{ $t('deleteFolder') }}</span>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
        <div class="manage-title" v-perm="['all-email:query','user:query','role:query','setting:query','analysis:query','reg-key:query']">
          <div>{{$t('manage')}}</div>
        </div>
        <el-menu-item @click="router.push({name: 'analysis'})" index="analysis" v-perm="'analysis:query'"
                      :class="route.meta.name === 'analysis' ? 'choose-item' : ''">
          <Icon icon="cm:chart" width="20" height="20" />
          <span class="menu-name" style="margin-left: 13px">{{$t('analytics')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'user'})" index="setting" v-perm="'user:query'"
                      :class="route.meta.name === 'user' ? 'choose-item' : ''">
          <Icon icon="cm:users" width="20" height="20" />
          <span class="menu-name" style="margin-left: 16px">{{$t('allUsers')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'all-email'})" index="all-email" v-perm="'all-email:query'"
                      :class="route.meta.name === 'all-email' ? 'choose-item' : ''">
          <Icon icon="cm:mail" width="20" height="20" />
          <span class="menu-name" style="margin-left: 15px">{{$t('allMail')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'role'})" index="setting" v-perm="'role:query'"
                      :class="route.meta.name === 'role' ? 'choose-item' : ''">
          <Icon icon="cm:shield" width="20" height="20" />
          <span class="menu-name" style="margin-left: 15px">{{$t('permissions')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'reg-key'})" index="reg-key" v-perm="'reg-key:query'"
                      :class="route.meta.name === 'reg-key' ? 'choose-item' : ''">
          <Icon icon="cm:key" width="20" height="20" />
          <span class="menu-name" style="margin-left: 15px">{{$t('inviteCode')}}</span>
        </el-menu-item>
        <el-menu-item @click="router.push({name: 'sys-setting'})" index="sys-setting" v-perm="'setting:query'"
                      :class="route.meta.name === 'sys-setting' ? 'choose-item' : ''">
          <Icon icon="cm:sliders" width="20" height="20" />
          <span class="menu-name" style="margin-left: 17px">{{$t('SystemSettings')}}</span>
        </el-menu-item>
      </el-menu>
    </div>
  </el-scrollbar>
  <div class="aside-foot">
    <button type="button" class="aside-toggle"
            :title="showRail ? t('expandSidebar') : t('collapseSidebar')"
            :aria-label="showRail ? t('expandSidebar') : t('collapseSidebar')"
            :aria-expanded="!showRail"
            @click="toggleCollapse">
      <Icon :icon="showRail ? 'cm:arrow-dock-right' : 'cm:arrow-dock-left'" width="19" height="19"/>
    </button>
    <button v-if="!showRail" type="button" class="aside-pin"
            :class="{ 'is-pinned': !collapsed }"
            :title="collapsed ? t('pinSidebar') : t('unpinSidebar')"
            :aria-label="collapsed ? t('pinSidebar') : t('unpinSidebar')"
            :aria-pressed="!collapsed"
            @click="togglePin">
      <Icon icon="cm:pin" width="18" height="18"/>
    </button>
  </div>
  </div>
  <el-dialog v-model="editor.open" append-to-body :title="$t(editor.id ? 'editFolder' : 'newFolder')"
             width="min(380px, 90vw)" :close-on-click-modal="!busy" :close-on-press-escape="!busy"
             :show-close="!busy" @opened="nameInput?.focus()">
    <el-input ref="nameInput" v-model="editor.name" :placeholder="$t('folderName')" :aria-label="$t('folderName')"
              :readonly="busy" @keyup.enter="saveFolder" />
    <template #footer>
      <el-button type="primary" style="width: 100%" :loading="busy" @click="saveFolder">
        {{ $t(editor.id ? 'save' : 'add') }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import router from "@/router/index.js";
import {computed, onMounted, ref, watch} from "vue";
import {useI18n} from 'vue-i18n'
import {useEmailStore} from '@/store/email.js'
import {folderRoute, useCurrentFolder} from '@/composables/useCurrentFolder.js'
import {useMailActions} from '@/composables/useMailActions.js'
import {folderAdd, folderUpdate, folderSort, folderDelete} from '@/request/folder.js'
import { useRoute } from "vue-router";
import {Icon} from "@iconify/vue";
import {useSettingStore} from "@/store/setting.js";
import {useUiStore} from "@/store/ui.js";
import {useDevice} from "@/composables/useDevice.js";

const settingStore = useSettingStore();
const uiStore = useUiStore();
const route = useRoute();
const moreOpen = computed({
  get: () => uiStore.moreOpen ?? ['trash', 'setting'].includes(route.name),
  set: value => { uiStore.moreOpen = value }
})
const {t} = useI18n()
// 桌面端可收起为图标栏，手机端抽屉里始终保持展开
const {isMobile: isPhone} = useDevice()
const collapsed = computed(() => uiStore.asideCollapsed && !isPhone.value)
// 收起态下鼠标悬停会临时弹出完整侧栏，移到别处自动收回；展开态点击书钉可固定为常开。
const hoverOpen = ref(false)
const showRail = computed(() => collapsed.value && !hoverOpen.value)
function onAsideEnter() {
  if (collapsed.value && !isPhone.value) hoverOpen.value = true
}
function onAsideLeave() {
  hoverOpen.value = false
}
function toggleCollapse() {
  if (showRail.value) {
    // 图标栏状态下：临时展开预览，不改变固定状态（要定住请点书钉）
    hoverOpen.value = true
  } else if (collapsed.value) {
    // 悬停/临时展开中点击折叠键：收回图标栏
    hoverOpen.value = false
  } else {
    // 已固定常开：收起为图标栏
    uiStore.asideCollapsed = true
    hoverOpen.value = false
  }
}
function togglePin() {
  if (collapsed.value) {
    // 从悬停临时弹出转为固定常开
    hoverOpen.value = false
    uiStore.asideCollapsed = false
  } else {
    uiStore.asideCollapsed = true
  }
}
watch(collapsed, value => {
  if (!value) hoverOpen.value = false
})
const emailStore = useEmailStore()
const foldersOpen = computed({
  get: () => uiStore.foldersOpen ?? (route.name === 'folder'),
  set: value => { uiStore.foldersOpen = value }
})
const busy = ref(false)
const editor = computed(() => uiStore.folderEditor)
const {moveMessages} = useMailActions()
const nameInput = ref(null)
const currentFolder = useCurrentFolder()
const currentId = computed(() => currentFolder.value?.folderId)

watch([() => emailStore.foldersLoaded, () => route.params.folderName], ([loaded, name]) => {
  if (loaded && name && !currentFolder.value) router.replace({name: 'email'})
}, {immediate: true})

onMounted(async () => {
  // 初始化时读取失败，进入侧边栏后重试一次。
  if (emailStore.foldersLoaded) return
  busy.value = true
  try {
    await emailStore.loadFolders()
  } catch (error) {
    console.error(error)
  } finally {
    busy.value = false
  }
})

async function saveFolder() {
  if (busy.value) return
  const {id, emailIds} = editor.value
  const name = editor.value.name.trim()
  if (!name) {
    ElMessage.error(t('folderNameRequired'))
    nameInput.value?.focus()
    return
  }
  busy.value = true
  try {
    let createdId
    if (id) {
      await folderUpdate(id, name)
      if (currentId.value === id) {
        currentFolder.value.name = name
        await router.replace({...folderRoute(name), query: route.query, hash: route.hash})
      }
    } else {
      createdId = await folderAdd(name)
    }
    editor.value.open = false
    foldersOpen.value = true
    try {
      if (createdId && emailIds.length) await moveMessages(createdId, emailIds, name)
    } finally {
      await emailStore.loadFolders()
    }
  } finally {
    busy.value = false
  }
}

async function folderCommand(item, command) {
  if (busy.value) return
  if (command === 'edit') return uiStore.openFolderEditor(item)
  if (command === 'delete') {
    const confirmed = await ElMessageBox.confirm(t('deleteFolderConfirm', {name: item.name}), {
      confirmButtonText: t('delete'), cancelButtonText: t('cancel'), type: 'warning'
    }).catch(() => false)
    if (!confirmed) return
  }
  busy.value = true
  try {
    if (command === 'delete') {
      await folderDelete(item.folderId)
      const scroll = emailStore.folderScrolls[item.folderId]
      const {text, startDate, endDate} = emailStore.mailboxSearch('folder:' + item.folderId).searchParams
      // 搜索结果为空或列表尚未加载完成时，不能判断文件夹为空。
      if (text || startDate || endDate || !scroll || scroll.firstLoad || scroll.loading || scroll.emailList.length) {
        emailStore.emailScroll?.refreshList()
        emailStore.sendScroll?.refreshList()
      }
      if (currentId.value === item.folderId) {
        await router.replace({name: 'email'})
      }
    } else {
      await folderSort(item.folderId, command)
    }
    await emailStore.loadFolders()
  } finally {
    busy.value = false
  }
}

const logoUrl = `${import.meta.env.BASE_URL}logo.svg`
const titleUsesDisplayFont = computed(() => !/\p{Script=Han}/u.test(settingStore.settings.title || ''))

function openCompose() {
  uiStore.writerRef.open()
}

</script>

<style lang="scss" scoped>

@font-face {
  font-family: "BAHAMASB";
  src: url("/fonts/BAHAMASB.woff") format("woff");
  font-weight: normal;
  font-style: normal;
  font-display: swap;
}

.title {
  margin: 10px 6px;
  height: 45px;
  border-radius: var(--ui-radius-sm);
  display: flex;
  position: relative;
  font-size: 18px;
  font-weight: 600;
  align-items: center;
  justify-content: flex-start;
  gap: 10px;
  color: #ffffff;
  transition: all 0.3s ease;
  max-width: 240px;
  padding: 0 10px;
  > div {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    max-width: calc(240px - 20px - 32px - 5px);
  }

  .logo {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    object-fit: contain;
  }

  .user-right-icon {
    align-self: center;
    position: absolute;
    font-size: 12px;
    right: 8px;
    color: #ffffff;
  }

}

.title.title-display {
  font-family: "BAHAMASB", Inter, "Helvetica Neue", Helvetica, sans-serif;
  font-size: 22px;
  font-weight: normal;
}

.compose-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: calc(100% - 24px);
  height: 42px;
  margin-right: 12px;
  margin-left: 12px;
  margin-bottom: 15px;
  border: 0;
  border-radius: var(--ui-radius);
  background: #1890ff;
  color: #ffffff;
  font-family: inherit;
  font-size: 15px;
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: #1064c0;
  }

  @media (max-width: 767px) {
    display: none;
  }
}

.manage-title {
  margin-top: 25px;
  padding-left: 20px;
  color: #fff;
}

.el-menu-item {
  margin: 3px 12px !important;
  border-radius: 6px;
  height: 36px;
  padding: 10px !important;
}

#folder-menu .el-menu-item {
  padding-left: 11px !important;
}

#more-menu {
  display: grid;
  row-gap: 3px;

  .el-menu-item {
    margin-block: 0 !important;
  }
}

.more-toggle,
.folder-heading > .folder-action {
  --menu-label-color: #a7a4b5;
}

.more-toggle {
  width: calc(100% - 24px);
  border: 0;
  font-family: inherit;
  gap: 17px;
  color: var(--secondary-text-color);
  padding-left: 13px !important;

  .menu-name {
    color: var(--menu-label-color);
    transition: inherit;
  }

  &:focus-visible {
    outline: 2px solid currentColor;
  }
}

.folder-row {
  position: relative;

  .el-menu-item {
    padding-right: 40px !important;
  }

  > .el-dropdown, > .folder-action {
    position: absolute;
    right: 18px;
    top: 4px;
  }
}

.folder-heading > .folder-action {
  color: var(--menu-label-color);
  transition: color var(--el-transition-duration);
}

.folder-row .el-menu-item > .iconify {
  flex-shrink: 0;
}

.folder-name {
  margin-left: 17px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.delete-folder {
  color: var(--el-color-danger);
}

.folder-action {
  display: grid;
  place-items: center;
  color: #fff;
  background: transparent;
  border: 0;
  border-radius: var(--ui-radius-sm);
  width: 28px;
  height: 28px;
  padding: 0;
  cursor: pointer;

  &:hover, &[aria-expanded="true"] {
    background: rgba(255, 255, 255, 0.14);
  }
}

@media (max-width: 1024px) {
  .folder-heading .more-toggle[aria-expanded="false"] + .folder-action {
    display: none;
  }
}

@media (hover: hover) and (pointer: fine) {
  .folder-row:not(.folder-heading):not(:hover):not(:focus-within) .folder-action:not([aria-expanded="true"]) {
    opacity: 0;
  }
}

@media (min-width: 1025px) and (hover: hover) and (pointer: fine) {
  .folder-heading:not(:hover):not(:focus-within) > .folder-action {
    opacity: 0;
  }
}

.choose-item {
  font-weight: 400;
  background: var(--aside-menu-active-background) !important;
  backdrop-filter: blur(4px);
}

@media (hover: hover) {
  .el-menu-item:hover {
    background: rgba(255, 255, 255, 0.08) !important;
  }

  .more-toggle:hover,
  .more-toggle:hover .menu-name,
  .folder-heading:hover .more-toggle,
  .folder-heading:hover .menu-name,
  .folder-heading:hover > .folder-action {
    color: var(--el-menu-text-color);
  }
}

.menu-name {
  user-select: none;
}


:deep(.el-scrollbar__wrap--hidden-default ) {
  background: var(--aside-backgound) !important;
}

:deep(.el-menu-item) {
  background: var(--aside-backgound);
}

:deep(.el-menu) {
  background: var(--aside-backgound);
}

.el-menu {
  border-right: 0;
  width: 260px;
}

:deep(.el-divider__text) {
  background: var(--aside-backgound);
  color: #FFFFFF;
}

.scroll {

}
</style>

<style lang="scss" scoped>
/* ===== 视觉升级：侧边栏 ===== */
.scroll :deep(.el-scrollbar__wrap--hidden-default) {
  background: transparent !important;
}

.scroll :deep(.el-menu),
.scroll :deep(.el-menu-item) {
  background: transparent !important;
}

.scroll :deep(.el-menu-item) {
  position: relative;
  height: 38px;
  margin: 3px 10px !important;
  padding: 10px 12px !important;
  border-radius: var(--ui-radius);
  color: rgba(255, 255, 255, 0.72);
  transition: background 0.16s ease, color 0.16s ease;
}

.scroll :deep(.el-menu-item .iconify) {
  opacity: 0.88;
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.scroll :deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08) !important;
  color: #fff;
}

.scroll :deep(.el-menu-item:hover .iconify) {
  opacity: 1;
  transform: scale(1.06);
}

.scroll :deep(.el-menu-item.choose-item) {
  color: #fff;
  background: linear-gradient(135deg, color-mix(in srgb, var(--el-color-primary) 80%, #0b1020), color-mix(in srgb, var(--el-color-primary) 42%, transparent)) !important;
  box-shadow: 0 8px 20px var(--ui-glow-2), inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

.scroll :deep(.el-menu-item.choose-item)::before {
  content: '';
  position: absolute;
  left: -10px;
  top: 9px;
  bottom: 9px;
  width: 3px;
  border-radius: 3px;
  background: #fff;
  box-shadow: 0 0 10px var(--ui-glow-white);
}

.compose-bar {
  height: 44px;
  border-radius: var(--ui-radius);
  font-weight: 600;
  letter-spacing: 0.4px;
  overflow: hidden;

  span {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  background: linear-gradient(135deg, var(--el-color-primary-light-3), var(--el-color-primary) 45%, var(--el-color-primary-dark-2));
  box-shadow: 0 10px 24px var(--ui-glow-2), inset 0 1px 0 rgba(255, 255, 255, 0.26);
  transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;

  &:hover {
    filter: brightness(1.06);
    transform: translateY(-1px);
    background: linear-gradient(135deg, var(--el-color-primary-light-3), var(--el-color-primary) 45%, var(--el-color-primary-dark-2));
    box-shadow: 0 14px 28px var(--ui-glow-3), inset 0 1px 0 rgba(255, 255, 255, 0.28);
  }

  &:active {
    transform: translateY(0) scale(0.985);
  }
}

.title {
  .logo {
    width: 34px;
    height: 34px;
    border-radius: var(--ui-radius);
    filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.35));
  }
  > div {
    font-weight: 650;
    letter-spacing: 0.2px;
  }
}

.chevron {
  transition: transform 0.18s ease;
  flex-shrink: 0;

  &.is-open {
    transform: rotate(180deg);
  }
}

.more-toggle {
  border-radius: var(--ui-radius-sm);
  height: 36px;
  color: rgba(255, 255, 255, 0.55);

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    color: rgba(255, 255, 255, 0.85);
  }
}

.manage-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 22px;
  padding-left: 18px;
  font-size: 12px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.42);

  &::after {
    content: '';
    flex: 1;
    height: 1px;
    margin-right: 16px;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.18), transparent);
  }
}
</style>

<style lang="scss" scoped>
/* ===== 可收缩侧边栏（参考 Cloudflare 侧栏：收起只留图标） ===== */
.aside-root {
  display: flex;
  flex-direction: column;
  width: 260px;
  height: 100%;
  overflow: hidden;
  background:
    radial-gradient(140% 55% at 0% 0%, var(--aside-glow-a), transparent 62%),
    radial-gradient(90% 45% at 100% 100%, var(--aside-glow-b), transparent 60%),
    linear-gradient(180deg, #161a2e 0%, #131728 58%, #0e1120 100%);
  transition: width 0.24s cubic-bezier(0.22, 0.61, 0.36, 1), box-shadow 0.2s ease;
  will-change: width;
}

.aside-root.is-collapsed {
  width: 78px;
}

/* 收起态悬停：浮层方式弹出完整侧栏，不挤压右侧内容 */
.aside-root.is-hovered {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 120;
  width: 260px;
  height: 100%;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.42), 4px 0 0 rgba(255, 255, 255, 0.04);
}

/* 展开时文字淡入，避免宽度过渡期间文字挤压变形 */
.aside-root:not(.is-collapsed) {
  .menu-name,
  .compose-bar span,
  .title > div {
    animation: asideLabelIn 0.2s ease both;
  }
}

@keyframes asideLabelIn {
  from {
    opacity: 0;
    transform: translateX(-4px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.scroll {
  flex: 1;
  min-height: 0;
}

.aside-foot {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px 14px;
}

.aside-toggle,
.aside-pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--ui-radius);
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, transform 0.16s ease;

  &:hover {
    color: #fff;
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.2);
  }

  &:active {
    transform: scale(0.94);
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 255, 255, 0.5);
    outline-offset: 2px;
  }
}

.aside-pin {
  .iconify {
    transition: transform 0.2s ease;
  }

  &.is-pinned {
    color: #ffffff;
    background: color-mix(in srgb, var(--el-color-primary) 42%, transparent);
    border-color: color-mix(in srgb, var(--el-color-primary) 58%, transparent);
    box-shadow: 0 6px 16px var(--ui-glow-2);

    .iconify {
      transform: rotate(-32deg);
    }

    &:hover {
      background: color-mix(in srgb, var(--el-color-primary) 52%, transparent);
      border-color: color-mix(in srgb, var(--el-color-primary) 68%, transparent);
    }
  }
}

.is-collapsed .aside-foot {
  justify-content: center;
  padding: 10px 0 14px;
}

.is-collapsed {
  .title {
    justify-content: center;
    padding: 0;
    margin: 12px 0 10px;

    > div {
      display: none;
    }
  }

  .compose-bar {
    width: 44px;
    height: 40px;
    margin: 0 auto 12px;
    padding: 0;
    gap: 0;

    span {
      display: none;
    }
  }

  .menu-name {
    display: none;
  }

  .more-toggle,
  .folder-heading {
    display: none !important;
  }

  #more-menu,
  #folder-menu {
    display: grid !important;
  }

  :deep(.el-menu-item) {
    justify-content: center;
    padding: 0 !important;
    margin: 3px 12px !important;
    height: 38px;
  }

  #more-menu .el-menu-item,
  #folder-menu .el-menu-item {
    justify-content: center;
    padding: 0 !important;
    margin: 3px 12px !important;
  }

  .folder-row > .el-dropdown,
  .folder-row > .folder-action {
    display: none;
  }

  .manage-title {
    height: 1px;
    margin: 10px 18px;
    padding: 0;
    background: rgba(255, 255, 255, 0.1);
    font-size: 0;
    overflow: hidden;

    &::after {
      display: none;
    }
  }

  :deep(.el-menu) {
    width: 78px;
  }
}

@media (max-width: 1024px) {
  .aside-root,
  .aside-root.is-collapsed {
    width: 260px;
  }

  .aside-foot {
    display: none;
  }
}
</style>
