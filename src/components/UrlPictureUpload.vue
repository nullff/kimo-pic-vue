<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { uploadPictureByUrl } from '@/api/pictureController'

interface Props {
  picture?: API.PictureVO
  spaceId?: string | number
  initialUrl?: string
  onSuccess?: (newPicture: API.PictureVO) => void
}

const props = defineProps<Props>()
const loading = ref(false)
const fileUrl = ref('')

onMounted(() => {
  if (props.initialUrl) {
    fileUrl.value = props.initialUrl
  }
})

async function handleUpload() {
  const url = fileUrl.value.trim()
  if (!url) {
    message.error('请输入图片 URL')
    return
  }
  if (!/^https?:\/\//i.test(url)) {
    message.error('仅支持 http 或 https 协议的图片地址')
    return
  }
  loading.value = true
  try {
    const params: API.PictureUploadRequest = { fileUrl: url }
    if (props.picture?.id) {
      params.id = props.picture.id as unknown as number
    }
    if (props.spaceId) {
      params.spaceId = props.spaceId as unknown as number
    }
    const res = await uploadPictureByUrl(params)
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
  <div class="url-picture-upload">
    <a-input-group compact class="url-input-group">
      <a-input
        v-model:value="fileUrl"
        placeholder="请输入图片 URL，如 https://example.com/logo.png"
        allow-clear
        @press-enter="handleUpload"
      />
      <a-button type="primary" :loading="loading" @click="handleUpload">提交</a-button>
    </a-input-group>

    <p class="url-tip">支持 jpg / jpeg / png / webp / gif / bmp 格式，图片大小不超过 2M（由后端校验）</p>

    <div v-if="picture?.url" class="url-preview">
      <img :src="picture.url" alt="图片预览" />
    </div>
  </div>
</template>

<style scoped>
.url-input-group {
  display: flex;
}

.url-input-group :deep(.ant-input) {
  width: calc(100% - 110px);
}

.url-input-group :deep(.ant-btn) {
  width: 110px;
}

.url-tip {
  margin: 10px 0 0;
  color: #8aa3bf;
  font-size: 12px;
}

.url-preview {
  margin-top: 16px;
}

.url-preview img {
  display: block;
  max-width: 100%;
  max-height: 320px;
  border-radius: 12px;
}
</style>
