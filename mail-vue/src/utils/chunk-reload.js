// 部署新版本后，旧页面里懒加载的路由分包文件名已变化（旧文件 404），会导致点击跳转时页面空白。
// 捕获到分包加载失败时自动整页刷新一次（8 秒内只自动刷新一次，避免死循环）。
export function isChunkLoadError(error) {
  const message = String(error?.message || error || '')
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk [\w-]+ failed|ChunkLoadError/i.test(message)
}

export function reloadForNewVersion(target) {
  const key = 'cm-chunk-reload-at'
  const last = Number(sessionStorage.getItem(key) || 0)
  if (Date.now() - last < 8000) return false
  sessionStorage.setItem(key, String(Date.now()))
  if (target) {
    window.location.assign(target)
  } else {
    window.location.reload()
  }
  return true
}
