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

export function toHexColor(input?: string): string {
  if (!input) {
    return ''
  }
  let value = input.trim()
  if (value.startsWith('#')) {
    value = value.slice(1)
  }
  if (value.startsWith('0x') || value.startsWith('0X')) {
    value = value.slice(2)
  }
  if (!/^[0-9a-fA-F]{1,8}$/.test(value)) {
    return ''
  }
  const hex = parseInt(value, 16).toString(16).padStart(6, '0')
  return `#${hex.slice(-6)}`
}
