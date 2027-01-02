<template>
  <div class="settings-page">
    <el-scrollbar height="100%">
  <div class="box">
    <div class="container">
      <div class="title">{{$t('profile')}}</div>
      <div class="item setting-row">
        <div>{{$t('emailAccount')}}</div>
        <div>{{ userStore.user.email }}</div>
      </div>
      <div class="item setting-row">
        <div>{{$t('password')}}</div>
        <div>
          <el-button type="primary" @click="pwdShow = true">{{ isSetPwd ? $t('setPwdBtn') : $t('changePwdBtn') }}</el-button>
        </div>
      </div>
    </div>
    <div class="language">
      <div class="title">{{$t('language')}}</div>
      <div class="language-row setting-row">
        <div>{{$t('preferredLanguage')}}</div>
        <el-select
            :model-value="langSelect"
            class="language-select"
            placeholder="Select"
            @change="changeLang"
        >
          <el-option label="中文" value="zh" @pointerdown.prevent.stop="changeLang('zh')"/>
          <el-option label="English" value="en" @pointerdown.prevent.stop="changeLang('en')"/>
        </el-select>
      </div>
    </div>
    <div class="preference-item">
      <div class="title" id="theme-label">{{$t('themeStyle')}}</div>
      <ThemeSelector/>
    </div>
    <div class="preference-item">
      <div class="title">{{$t('noticeTitle')}}</div>
      <div class="language-row setting-row">
        <div>{{$t('noticeInfo')}}</div>
        <div>
          <el-button @click="uiStore.showNotice()">{{$t('viewNotice')}}</el-button>
        </div>
      </div>
    </div>
    <div class="del-email" v-perm="'my:delete'">
      <div class="title">{{$t('deleteUser')}}</div>
      <div style="color: var(--regular-text-color);">
        {{$t('delAccountMsg')}}
      </div>
      <div>
        <el-button type="primary" @click="deleteConfirm">{{$t('deleteUserBtn')}}</el-button>
      </div>
    </div>
    <div class="settings-footer">
      <div class="copyright">© {{ year }} {{ siteTitle }} · {{ $t('copyrightText') }}</div>
      <div class="footer-links">
        <a href="javascript:;" @click="openDoc('user')">{{ $t('userAgreement') }}</a>
        <span class="dot">·</span>
        <a href="javascript:;" @click="openDoc('privacy')">{{ $t('platformPolicy') }}</a>
      </div>
    </div>
    <el-dialog v-model="pwdShow" :title="isSetPwd ? $t('setPasswordTitle') : $t('changePassword')" width="340">
      <div class="update-pwd">
        <el-input type="password" :placeholder="$t('newPassword')" v-model="form.password" autocomplete="off" @keyup.enter="submitPwd"/>
        <el-input type="password" :placeholder="$t('confirmPassword')" v-model="form.newPwd" autocomplete="off" @keyup.enter="submitPwd"/>
        <el-button type="primary" :loading="setPwdLoading" @click="submitPwd">{{$t('save')}}</el-button>
      </div>
    </el-dialog>
    <el-dialog v-model="showDoc" class="agreement-dialog" width="min(680px, 92vw)" top="7vh" append-to-body>
      <template #header>
        <div class="agreement-head">
          <span class="agreement-title">{{ doc.title }}</span>
          <span class="agreement-meta">{{ docMeta }}</span>
        </div>
      </template>
      <div class="agreement-body">
        <div v-for="(sec, i) in doc.sections" :key="i" class="agreement-section">
          <div class="agreement-heading">{{ sec.heading }}</div>
          <p v-for="(para, j) in sec.paragraphs" :key="j" class="agreement-para">{{ para }}</p>
        </div>
      </div>
      <template #footer>
        <div class="agreement-footer">
          <el-button type="primary" @click="showDoc = false">{{ $t('confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
    </el-scrollbar>
  </div>
</template>
<script setup>
import {computed, reactive, ref, defineOptions} from 'vue'
import {resetPassword, setPassword, userDelete} from "@/request/my.js";
import {useUserStore} from "@/store/user.js";
import router from "@/router/index.js";
import {useI18n} from "vue-i18n";
import {USER_AGREEMENT, PRIVACY_POLICY} from "@/constants/agreement.js";
import {useSettingStore} from "@/store/setting.js";
import {useUiStore} from "@/store/ui.js";
import ThemeSelector from "@/components/theme-selector/index.vue";

const { t, locale } = useI18n()
const settingStore = useSettingStore()
const uiStore = useUiStore()
const userStore = useUserStore();
const setPwdLoading = ref(false)
const langSelect = ref(settingStore.lang)
const showDoc = ref(false)
const docType = ref('user')
const year = new Date().getFullYear()
const siteTitle = computed(() => settingStore.settings.title || 'Cheerful Mail')
const docSource = computed(() => docType.value === 'privacy' ? PRIVACY_POLICY : USER_AGREEMENT)
const doc = computed(() => docSource.value[locale.value === 'en' ? 'en' : 'zh'])
const docMeta = computed(() => locale.value === 'en'
  ? `Version ${docSource.value.version} · Updated: ${docSource.value.updatedAt.en}`
  : `版本 ${docSource.value.version} · 更新日期：${docSource.value.updatedAt.zh}`)

function openDoc(type) {
  docType.value = type
  showDoc.value = true
}

defineOptions({
  name: 'setting'
})

function changeLang(lang) {
  let setting = {}
  try {
    setting = JSON.parse(localStorage.getItem('setting') || '{}')
  } catch (e) {
    setting = {}
  }
  localStorage.setItem('setting', JSON.stringify({...setting, lang}))
  window.location.reload()
}

const pwdShow = ref(false)
const isSetPwd = computed(() => userStore.user && userStore.user.passwordSet === 0)
const form = reactive({
  password: '',
  newPwd: '',
})

const deleteConfirm = () => {
  ElMessageBox.confirm(t('delAccountConfirm'), {
    confirmButtonText: t('confirm'),
    cancelButtonText: t('cancel'),
    type: 'warning'
  }).then(() => {
    userDelete().then(() => {
      localStorage.removeItem('token');
      router.replace('/login');
      ElMessage({
        message: t('delSuccessMsg'),
        type: 'success',
        plain: true,
      })
    })
  })
}


function submitPwd() {

  if (setPwdLoading.value) return

  if (!form.password) {
    ElMessage({
      message: t('emptyPwdMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (form.password.length < 6) {
    ElMessage({
      message: t('pwdLengthMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  if (form.password !== form.newPwd) {
    ElMessage({
      message: t('confirmPwdFailMsg'),
      type: 'error',
      plain: true,
    })
    return
  }

  setPwdLoading.value = true
  const req = isSetPwd.value ? setPassword(form.password) : resetPassword(form.password)
  req.then(() => {
    ElMessage({
      message: t('saveSuccessMsg'),
      type: 'success',
      plain: true,
    })
    pwdShow.value = false
    setPwdLoading.value = false
    form.password = ''
    form.newPwd = ''
    if (isSetPwd.value) userStore.refreshUserInfo()
  }).catch(() => {
    setPwdLoading.value = false
  })

}

</script>
<style scoped lang="scss">
.settings-page {
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.box {
  padding: 40px 40px;

  @media (max-width: 767px) {
    padding: 30px 30px;
  }

  .update-pwd {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  .title {
    font-size: 18px;
    font-weight: bold;
  }

  .container {
    font-size: 14px;
    display: grid;
    gap: 20px;
    margin-bottom: 40px;

  }

  .preference-item,
  .language {
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 40px;
    align-items: flex-start;

  }

  .setting-row {
    width: 100%;
    display: grid;
    grid-template-columns: 120px 220px;
    align-items: center;
    column-gap: 110px;
    font-size: 14px;

    > div:first-child {
      font-weight: bold;
      min-width: 0;
      text-align: left;
    }

    > div:last-child {
      min-width: 0;
      overflow: hidden;
      text-align: left;
    }

    @media (max-width: 767px) {
      grid-template-columns: 120px minmax(0, 1fr);
      column-gap: 24px;
    }
  }

  .language-select {
    width: 110px;
    max-width: 100%;
  }

  .del-email {
    font-size: 14px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .settings-footer {
    margin-top: 48px;
    padding-top: 20px;
    border-top: 1px solid var(--el-border-color-lighter);
    display: flex;
    flex-direction: column;
    gap: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);

    .footer-links {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;

      a {
        color: var(--el-color-primary);
        text-decoration: none;
      }

      .dot {
        opacity: 0.6;
      }
    }
  }
}
</style>

<style lang="scss">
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
