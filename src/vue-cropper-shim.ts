/**
 * vue-cropper 类型 shim（仅类型检查使用，运行时由 Vite 解析 node_modules 真实包）
 * 该库自带 typings 指向缺失声明的 .vue 文件，无法直接通过 vue-tsc，故在 tsconfig paths 中映射到此处。
 */
import type { DefineComponent } from 'vue'

export interface VueCropperInstance {
  changeScale(num: number): void
  rotateLeft(): void
  rotateRight(): void
  rotateClear(): void
  startCrop(): void
  stopCrop(): void
  clearCrop(): void
  goAutoCrop(cw?: number, ch?: number): void
  refresh(): void
  getCropData(cb: (data: string) => void): void
  getCropBlob(cb: (blob: Blob) => void): void
}

export interface VueCropperProps {
  img?: string
  autoCrop?: boolean
  autoCropWidth?: number
  autoCropHeight?: number
  fixed?: boolean
  fixedNumber?: [number, number]
  fixedBox?: boolean
  canMove?: boolean
  canMoveBox?: boolean
  canScale?: boolean
  centerBox?: boolean
  info?: boolean
  infoTrue?: boolean
  outputType?: 'jpeg' | 'png' | 'webp'
  outputSize?: number
  maxImgSize?: number
  mode?: string
  onImgLoad?: (status: 'loading' | 'success' | 'error') => void
}

type VueCropperComponent = DefineComponent<VueCropperProps> & {
  new (): VueCropperInstance
}

export const VueCropper = {} as VueCropperComponent

const globalCropper = {
  version: '1.1.4',
  VueCropper,
  install: () => {},
}

export default globalCropper
