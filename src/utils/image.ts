/**
 * 图片托管域名（腾讯云 COS）
 * 前端通过 /cos 代理同源访问，避免 canvas 跨域污染
 */
export const COS_HOST = 'https://kimoju-test-1305860849.cos.ap-nanjing.myqcloud.com'

/**
 * 将 COS 图片地址转换为前端同源代理地址（/cos/...）
 * 非 COS 域名原样返回；保留 query 参数并归一化多余斜杠
 */
export function toLocalImageUrl(url?: string): string | undefined {
  if (!url) {
    return undefined
  }
  if (!url.startsWith(COS_HOST)) {
    return url
  }
  const pathAndQuery = url.slice(COS_HOST.length)
  const queryIndex = pathAndQuery.indexOf('?')
  const path = queryIndex >= 0 ? pathAndQuery.slice(0, queryIndex) : pathAndQuery
  const query = queryIndex >= 0 ? pathAndQuery.slice(queryIndex) : ''
  const normalizedPath = path.replace(/\/{2,}/g, '/')
  return `${window.location.origin}/cos${normalizedPath}${query}`
}

/**
 * 将图片按任意角度（度）旋转后导出为 blob
 * jpeg 使用白底，其余格式透明底；输出画布按旋转后包围盒尺寸
 */
export function rotateImageToBlob(
  img: HTMLImageElement,
  angleDeg: number,
  mime: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const rad = (angleDeg * Math.PI) / 180
    const cos = Math.abs(Math.cos(rad))
    const sin = Math.abs(Math.sin(rad))
    const width = Math.max(1, Math.round(img.naturalWidth * cos + img.naturalHeight * sin))
    const height = Math.max(1, Math.round(img.naturalWidth * sin + img.naturalHeight * cos))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      reject(new Error('无法创建画布上下文'))
      return
    }
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, width, height)
    }
    ctx.translate(width / 2, height / 2)
    ctx.rotate(rad)
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
        } else {
          reject(new Error('图片导出失败'))
        }
      },
      mime,
      quality,
    )
  })
}
