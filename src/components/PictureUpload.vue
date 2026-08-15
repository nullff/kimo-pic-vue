<script setup lang="ts">
import { ref } from 'vue'
import { LoadingOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { UploadFile } from 'ant-design-vue'
import request from '@/request'

interface Props {
  picture?: API.PictureVO
  onSuccess?: (newPicture: API.PictureVO) => void
}

const props = defineProps<Props>()
const loading = ref(false)

function beforeUpload(file: UploadFile) {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  if (!isJpgOrPng) {
    message.error('不支持上传该格式的图片，推荐 jpg 或 png')
  }
  const isLt2M = (file.size ?? 0) / 1024 / 1024 < 2
  if (!isLt2M) {
    message.error('不能上传超过 2M 的图片')
  }
  return isJpgOrPng && isLt2M
}

async function handleUpload(options: { file: File }) {
  loading.value = true
  try {
    const formData = new FormData()
    if (props.picture?.id) {
      formData.append('id', String(props.picture.id))
    }
    formData.append('file', options.file)
    const res = await request<API.BaseResponsePictureVO>('/api/picture/upload', {
      method: 'POST',
      data: formData,
    })
    if (res.data.code === 0 && res.data.data) {
      message.success('图片上传成功')
      props.onSuccess?.(res.data.data)
    } else {
      message.error(`图片上传失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('图片上传失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="picture-upload">
    <a-upload
      list-type="picture-card"
      :show-upload-list="false"
      :custom-request="handleUpload"
      :before-upload="beforeUpload"
      accept="image/jpeg,image/png"
    >
      <img v-if="picture?.url" :src="picture.url" alt="图片预览" class="picture-preview" />
      <div v-else class="upload-trigger">
        <LoadingOutlined v-if="loading" class="upload-icon" />
        <PlusOutlined v-else class="upload-icon" />
        <div class="upload-text">{{ loading ? '上传中…' : '点击或拖拽上传图片' }}</div>
      </div>
    </a-upload>
  </div>
</template>

<style scoped>
.picture-upload {
  width: 100%;
}

.picture-upload :deep(.ant-upload) {
  width: 100% !important;
  height: 100% !important;
  min-height: 152px;
  min-width: 152px;
}

.picture-upload :deep(.ant-upload-select-picture-card) {
  width: 100% !important;
  height: auto !important;
  min-height: 152px;
}

.picture-preview {
  max-width: 100%;
  max-height: 480px;
  object-fit: contain;
}

.upload-trigger {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 152px;
}

.upload-icon {
  color: #8aa3bf;
  font-size: 32px;
}

.upload-text {
  margin-top: 8px;
  color: #4d6480;
}
</style>
