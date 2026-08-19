<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { VueCropper } from 'vue-cropper'
import 'vue-cropper/dist/index.css'
import request from '@/request'
import { rotateImageToBlob, toLocalImageUrl } from '@/utils/image'

interface Props {
  imageUrl?: string
  picture?: API.PictureVO
  spaceId?: string | number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  success: [picture: API.PictureVO]
}>()

const visible = ref(false)
const loading = ref(false)
const uploading = ref(false)
const loadError = ref(false)
const aspectRatio = ref('free')
const rotation = ref(0)
const cropperImg = ref<string>()

const cropperRef = ref<InstanceType<typeof VueCropper>>()
const originalImage = ref<HTMLImageElement>()
let rotatedObjectUrl: string | undefined
let rotateTimer: number | undefined
let loadSeq = 0

const ASPECT_RATIO_OPTIONS = [
  { label: '自由', value: 'free' },
  { label: '1:1', value: '1:1' },
  { label: '4:3', value: '4:3' },
  { label: '16:9', value: '16:9' },
  { label: '3:4', value: '3:4' },
  { label: '9:16', value: '9:16' },
]

const currentAspectRatio = computed<[number, number]>(() => {
  if (aspectRatio.value === 'free') {
    return [0, 0]
  }
  const [width = 0, height = 0] = aspectRatio.value.split(':').map(Number)
  return [width, height]
})

function guessFormat(url?: string) {
  const match = url?.toLowerCase().match(/\.(jpg|jpeg|png|webp|gif|bmp)(?:[?#]|$)/)
  return match?.[1] ?? ''
}

// jpg/jpeg 输出 jpeg（白底），png/webp/gif/bmp 统一输出 png（保留透明通道）
const outputMime = computed(() => {
  const format = props.picture?.picFormat?.toLowerCase() || guessFormat(props.imageUrl)
  return format === 'jpg' || format === 'jpeg' ? 'image/jpeg' : 'image/png'
})

const outputType = computed(() => (outputMime.value === 'image/jpeg' ? 'jpeg' : 'png'))
const outputExtension = computed(() => (outputMime.value === 'image/jpeg' ? 'jpg' : 'png'))

function normalizeAngle(deg: number) {
  let value = deg % 360
  if (value > 180) {
    value -= 360
  }
  if (value <= -180) {
    value += 360
  }
  return value
}

function revokeRotatedUrl() {
  if (rotatedObjectUrl) {
    URL.revokeObjectURL(rotatedObjectUrl)
    rotatedObjectUrl = undefined
  }
}

function openModal() {
  visible.value = true
  loadError.value = false
  rotation.value = 0
  loadOriginalImage()
}

async function loadOriginalImage() {
  const seq = ++loadSeq
  const sourceUrl = toLocalImageUrl(props.imageUrl)
  if (!sourceUrl) {
    loadError.value = true
    message.error('图片地址为空，无法编辑')
    return
  }
  const img = new Image()
  img.onload = () => {
    if (seq !== loadSeq) {
      return
    }
    originalImage.value = img
    cropperImg.value = sourceUrl
    loadError.value = false
  }
  img.onerror = () => {
    if (seq !== loadSeq) {
      return
    }
    originalImage.value = undefined
    loadError.value = true
    message.error('图片加载失败，请刷新后重试')
  }
  img.src = sourceUrl
}

watch(rotation, (deg) => {
  if (!visible.value) {
    return
  }
  window.clearTimeout(rotateTimer)
  rotateTimer = window.setTimeout(() => applyRotation(deg), 150)
})

// 切换裁剪比例后重建裁剪框（vue-cropper 不会自动应用新的 fixedNumber）
watch(aspectRatio, async () => {
  if (!visible.value) {
    return
  }
  await nextTick()
  cropperRef.value?.goAutoCrop()
})

async function applyRotation(deg: number) {
  const img = originalImage.value
  if (!img || !visible.value) {
    return
  }
  const sourceUrl = toLocalImageUrl(props.imageUrl)
  if (deg === 0) {
    revokeRotatedUrl()
    cropperImg.value = sourceUrl
    await nextTick()
    // vue-cropper 不监听 img 变化，需手动刷新重新加载
    cropperRef.value?.refresh()
    return
  }
  loading.value = true
  try {
    const blob = await rotateImageToBlob(img, deg, outputMime.value)
    // 旋转过程中用户可能已切到其他角度，丢弃过期结果
    if (!visible.value || rotation.value !== deg) {
      return
    }
    const url = URL.createObjectURL(blob)
    revokeRotatedUrl()
    rotatedObjectUrl = url
    cropperImg.value = url
    await nextTick()
    cropperRef.value?.refresh()
  } catch {
    message.error('图片旋转失败，请重试')
  } finally {
    loading.value = false
  }
}

function rotateLeft() {
  rotation.value = normalizeAngle(rotation.value - 90)
}

function rotateRight() {
  rotation.value = normalizeAngle(rotation.value + 90)
}

function resetRotation() {
  rotation.value = 0
}

function changeScale(num: number) {
  cropperRef.value?.changeScale(num)
}

function handleImgLoad(status: string) {
  if (status === 'error' && visible.value) {
    loadError.value = true
  } else if (status === 'success') {
    loadError.value = false
  }
}

function handleConfirm() {
  if (!props.picture?.id) {
    message.error('图片信息不完整，无法保存')
    return
  }
  if (loadError.value) {
    message.error('图片尚未加载成功，无法保存')
    return
  }
  cropperRef.value?.getCropBlob(async (blob: Blob) => {
    await uploadCroppedBlob(blob)
  })
}

async function uploadCroppedBlob(blob: Blob) {
  uploading.value = true
  try {
    const fileName = `${props.picture?.name || 'image'}.${outputExtension.value}`
    const file = new File([blob], fileName, { type: outputMime.value })
    if (file.size > 2 * 1024 * 1024) {
      message.error('编辑后的图片超过 2M，请缩小裁剪区域后重试')
      return
    }
    const formData = new FormData()
    if (props.picture?.id) {
      formData.append('id', String(props.picture.id))
    }
    if (props.spaceId) {
      formData.append('spaceId', String(props.spaceId))
    }
    formData.append('file', file)
    const res = await request<API.BaseResponsePictureVO>('/api/picture/upload', {
      method: 'POST',
      data: formData,
    })
    if (res.data.code === 0 && res.data.data) {
      message.success('图片编辑成功')
      emit('success', res.data.data)
      closeModal()
    } else {
      message.error(`图片保存失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('图片保存失败，请稍后重试')
  } finally {
    uploading.value = false
  }
}

function closeModal() {
  visible.value = false
  window.clearTimeout(rotateTimer)
  revokeRotatedUrl()
  originalImage.value = undefined
  rotation.value = 0
  aspectRatio.value = 'free'
  cropperImg.value = undefined
  loadError.value = false
}

defineExpose({ openModal })
</script>

<template>
  <a-modal
    v-model:open="visible"
    class="image-cropper-modal"
    title="编辑图片"
    width="720px"
    :footer="false"
    :mask-closable="!uploading"
    :keyboard="!uploading"
    @cancel="closeModal"
  >
    <a-spin :spinning="loading" tip="旋转处理中…">
      <div class="cropper-area">
        <VueCropper
          ref="cropperRef"
          :img="cropperImg"
          :auto-crop="true"
          :center-box="true"
          :can-move-box="true"
          :can-scale="true"
          :info="true"
          :fixed="aspectRatio !== 'free'"
          :fixed-number="currentAspectRatio"
          :output-type="outputType"
          @img-load="handleImgLoad"
        />
      </div>
    </a-spin>

    <a-alert
      v-if="loadError"
      type="error"
      show-icon
      message="图片加载失败"
      description="图片可能已失效或暂时无法加载，请关闭弹窗后重试。"
      class="cropper-alert"
    />

    <div class="cropper-toolbar">
      <div class="toolbar-row">
        <span class="toolbar-label">裁剪比例</span>
        <a-radio-group v-model:value="aspectRatio" size="small" button-style="solid">
          <a-radio-button
            v-for="option in ASPECT_RATIO_OPTIONS"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </a-radio-button>
        </a-radio-group>
      </div>

      <div class="toolbar-row">
        <span class="toolbar-label">旋转角度</span>
        <a-slider
          v-model:value="rotation"
          :min="-180"
          :max="180"
          :step="1"
          class="rotation-slider"
        />
        <span class="rotation-value">{{ rotation }}°</span>
        <a-button-group size="small">
          <a-button @click="rotateLeft">左旋 90°</a-button>
          <a-button @click="rotateRight">右旋 90°</a-button>
          <a-button @click="resetRotation">重置</a-button>
        </a-button-group>
      </div>

      <div class="toolbar-row">
        <span class="toolbar-label">缩放</span>
        <a-button-group size="small">
          <a-button @click="changeScale(-1)">缩小</a-button>
          <a-button @click="changeScale(1)">放大</a-button>
        </a-button-group>
      </div>
    </div>

    <div class="cropper-footer">
      <a-button :disabled="uploading" @click="closeModal">取消</a-button>
      <a-button
        type="primary"
        :loading="uploading"
        :disabled="loadError"
        @click="handleConfirm"
      >
        保存图片
      </a-button>
    </div>
  </a-modal>
</template>

<style scoped>
.image-cropper-modal :deep(.ant-modal-body) {
  padding-top: 8px;
}

.cropper-area {
  height: 400px;
  overflow: hidden;
  background: #f7fbff;
  border: 1px solid #e8f1fb;
  border-radius: 12px;
}

.cropper-area :deep(.vue-cropper) {
  height: 400px;
}

.cropper-alert {
  margin-top: 12px;
}

.cropper-toolbar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 16px;
  padding: 14px 16px;
  background: #f7fbff;
  border-radius: 12px;
}

.toolbar-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.toolbar-label {
  flex-shrink: 0;
  width: 64px;
  color: #4d6480;
  font-size: 13px;
}

.rotation-slider {
  flex: 1;
  min-width: 140px;
  margin: 0;
}

.rotation-value {
  width: 44px;
  color: #0e2a47;
  font-size: 13px;
  font-weight: 600;
  text-align: right;
}

.cropper-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

@media (max-width: 576px) {
  .cropper-area {
    height: 320px;
  }

  .cropper-area :deep(.vue-cropper) {
    height: 320px;
  }

  .toolbar-label {
    width: 100%;
  }
}
</style>
