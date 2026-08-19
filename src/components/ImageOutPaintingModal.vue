<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  createPictureOutPaintingTask,
  getPictureOutPaintingTask,
  uploadPictureByUrl,
} from '@/api/pictureController'

interface Props {
  picture?: API.PictureVO
}

const props = defineProps<Props>()
const emit = defineEmits<{
  success: [picture: API.PictureVO]
}>()

const visible = ref(false)
const resultImageUrl = ref<string>()
const taskId = ref<string>()
const uploadLoading = ref(false)
const aspectRatio = ref('free')
const scale = ref(2)

let pollingTimer: number | undefined

// OpenAPI 生成时同名 Output 类被合并，缺少 outputImageUrl 字段，用交叉类型补充
type OutPaintingTaskResult = API.GetOutPaintingTaskResponse & {
  output?: API.Output & { outputImageUrl?: string }
}

const ASPECT_RATIO_OPTIONS = [
  { label: '自由', value: 'free' },
  { label: '1:1', value: '1:1' },
  { label: '4:3', value: '4:3' },
  { label: '16:9', value: '16:9' },
  { label: '3:4', value: '3:4' },
  { label: '9:16', value: '9:16' },
]

function openModal() {
  visible.value = true
}

function closeModal() {
  visible.value = false
}

function clearPolling() {
  if (pollingTimer) {
    window.clearInterval(pollingTimer)
    pollingTimer = undefined
  }
  taskId.value = undefined
}

function startPolling() {
  if (!taskId.value) {
    return
  }
  pollingTimer = window.setInterval(async () => {
    const currentTaskId = taskId.value
    if (!currentTaskId) {
      return
    }
    try {
      const res = await getPictureOutPaintingTask({ taskId: currentTaskId })
      const taskResult = res.data.data as OutPaintingTaskResult | undefined
      const status = taskResult?.output?.taskStatus
      if (status === 'SUCCEEDED') {
        message.success('扩图任务成功')
        resultImageUrl.value = taskResult?.output?.outputImageUrl
        clearPolling()
      } else if (status === 'FAILED') {
        message.error('扩图任务失败，请重新生成')
        clearPolling()
      } else if (status === 'UNKNOWN') {
        message.error('任务不存在或状态未知，请重新生成')
        clearPolling()
      }
    } catch {
      message.error('检测任务状态失败，请稍后重试')
      clearPolling()
    }
  }, 3000)
}

async function createTask() {
  if (!props.picture?.id) {
    message.error('图片信息不完整，无法扩图')
    return
  }
  const parameters: API.Parameters = {
    x_scale: scale.value,
    y_scale: scale.value,
  }
  if (aspectRatio.value !== 'free') {
    parameters.outputRatio = aspectRatio.value
  }
  try {
    const res = await createPictureOutPaintingTask({
      pictureId: props.picture.id as unknown as number,
      parameters,
    })
    if (res.data.code === 0 && res.data.data?.output?.taskId) {
      message.success('创建任务成功，请耐心等待，不要退出界面')
      taskId.value = res.data.data.output.taskId
      startPolling()
    } else {
      message.error(`创建任务失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('创建任务失败，请稍后重试')
  }
}

async function handleUpload() {
  if (!resultImageUrl.value || !props.picture?.id) {
    return
  }
  uploadLoading.value = true
  try {
    const params: API.PictureUploadRequest = {
      fileUrl: resultImageUrl.value,
      id: props.picture.id as unknown as number,
    }
    const res = await uploadPictureByUrl(params)
    if (res.data.code === 0 && res.data.data) {
      message.success('图片上传成功')
      emit('success', res.data.data)
      closeModal()
    } else {
      message.error(`图片上传失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('图片上传失败，请稍后重试')
  } finally {
    uploadLoading.value = false
  }
}

onUnmounted(() => {
  clearPolling()
})

defineExpose({ openModal })
</script>

<template>
  <a-modal
    v-model:open="visible"
    class="image-out-painting"
    title="AI 扩图"
    width="720px"
    :footer="false"
    :mask-closable="!uploadLoading"
    :keyboard="!uploadLoading"
    @cancel="closeModal"
  >
    <div class="painting-grid">
      <div class="painting-card">
        <h4 class="painting-card-title">原始图片</h4>
        <div class="painting-image-wrap">
          <img v-if="picture?.url" :src="picture.url" :alt="picture.name || '原始图片'" />
          <span v-else class="painting-empty">暂无图片</span>
        </div>
      </div>

      <div class="painting-card">
        <h4 class="painting-card-title">扩图结果</h4>
        <div class="painting-image-wrap">
          <img
            v-if="resultImageUrl"
            :src="resultImageUrl"
            :alt="picture?.name || '扩图结果'"
          />
          <div v-else class="painting-placeholder">
            <a-spin v-if="taskId" size="small" />
            <span>{{ taskId ? 'AI 正在扩图，请耐心等待…' : '生成后将在此展示' }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="painting-toolbar">
      <div class="toolbar-row">
        <span class="toolbar-label">目标比例</span>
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
        <span class="toolbar-label">扩展倍数</span>
        <a-radio-group v-model:value="scale" size="small" button-style="solid">
          <a-radio-button :value="2">2 倍</a-radio-button>
          <a-radio-button :value="3">3 倍</a-radio-button>
        </a-radio-group>
      </div>
    </div>

    <div class="painting-footer">
      <a-button :disabled="uploadLoading" @click="closeModal">取消</a-button>
      <a-button
        type="primary"
        ghost
        :loading="Boolean(taskId)"
        :disabled="Boolean(taskId)"
        @click="createTask"
      >
        生成图片
      </a-button>
      <a-button
        v-if="resultImageUrl"
        type="primary"
        :loading="uploadLoading"
        @click="handleUpload"
      >
        应用结果
      </a-button>
    </div>
  </a-modal>
</template>

<style scoped>
.image-out-painting :deep(.ant-modal-body) {
  padding-top: 8px;
}

.painting-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.painting-card {
  padding: 12px;
  background: #f7fbff;
  border: 1px solid #e8f1fb;
  border-radius: 12px;
}

.painting-card-title {
  margin: 0 0 10px;
  color: #0e2a47;
  font-size: 13px;
  font-weight: 600;
}

.painting-image-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 8px;
}

.painting-image-wrap img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.painting-empty {
  color: #8aa3bf;
  font-size: 13px;
}

.painting-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 100%;
  color: #8aa3bf;
  font-size: 13px;
  border: 1px dashed #c9dcef;
  border-radius: 8px;
}

.painting-toolbar {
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

.painting-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 16px;
}

@media (max-width: 576px) {
  .painting-grid {
    grid-template-columns: 1fr;
  }

  .painting-image-wrap {
    height: 220px;
  }

  .toolbar-label {
    width: 100%;
  }
}
</style>
