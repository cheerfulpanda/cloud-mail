import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
    state: () => ({
        asideShow: window.innerWidth > 1024,
        // null 表示用户尚未选择，按当前页面决定是否展开。
        moreOpen: null,
        foldersOpen: null,
        folderEditor: { open: false, id: null, name: '', emailIds: [] },
        accountShow: false,
        backgroundLoading: true,
        changeNotice: 0,
        writerRef: null,
        changePreview: 0,
        previewData: {},
        key: 0,
        dark: false,
        // 外观模式：light / dark / system（跟随系统）
        themeMode: '',
        // 自定义风格：主色调、界面圆角、字体缩放与光效
        accentColor: '#1890ff',
        radius: 10,
        fontScale: 1,
        glow: true,
        asideGlow: true,
        // 桌面端侧边栏是否收起为图标栏
        asideCollapsed: false,
        asideCount: {
            email: 0,
            send: 0,
            sysEmail: 0
        }
    }),
    actions: {
        openFolderEditor(folder, emailIds = []) {
            this.folderEditor = { open: true, id: folder?.folderId ?? null, name: folder?.name ?? '', emailIds }
        },
        showNotice() {
            this.changeNotice ++
        },
        previewNotice(data) {
            this.previewData = data
            this.changePreview ++
        }
    },
    persist: {
        pick: ['accountShow', 'dark', 'themeMode', 'moreOpen', 'foldersOpen', 'accentColor', 'radius', 'fontScale', 'glow', 'asideGlow', 'asideCollapsed'],
    },
})
