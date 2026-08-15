import { saveAs } from 'file-saver'

export function formatSize(size?: number) {
  if (!size) {
    return '未知'
  }
  if (size < 1024) {
    return `${size} B`
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(2)} KB`
  }
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

export function downloadImage(url?: string, fileName?: string) {
  if (!url) {
    return
  }
  try {
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = fileName || ''
    anchor.rel = 'noopener'
    anchor.style.display = 'none'
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
  } catch {
    saveAs(url, fileName)
  }
}
