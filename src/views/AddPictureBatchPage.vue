<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { uploadPictureByBatch } from '@/api/pictureController'

const router = useRouter()
const loading = ref(false)
const formData = reactive<API.PictureUploadByBatchRequest>({
  searchText: '',
  count: 10,
  namePrefix: '',
})

async function handleSubmit() {
  loading.value = true
  try {
    const res = await uploadPictureByBatch({ ...formData })
    if (res.data.code === 0 && res.data.data) {
      message.success(`创建成功，共 ${res.data.data} 条`)
      router.push({ path: '/' })
    } else {
      message.error(`创建失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section id="addPictureBatchPage" class="batch-page">
    <h2 class="page-title">批量创建图片</h2>

    <div class="page-card">
      <p class="page-tip">该功能仅管理员可用，请确保抓取到的图片有合法的使用权限。</p>

      <a-form layout="vertical" :model="formData" @finish="handleSubmit">
        <a-form-item
          label="关键词"
          name="searchText"
          :rules="[{ required: true, message: '请输入关键词' }]"
        >
          <a-input v-model:value="formData.searchText" placeholder="请输入关键词" allow-clear />
        </a-form-item>

        <a-form-item label="抓取数量" name="count">
          <a-input-number
            v-model:value="formData.count"
            :min="1"
            :max="30"
            placeholder="请输入数量"
            style="min-width: 180px"
          />
          <span class="count-hint">单次最多抓取 30 条</span>
        </a-form-item>

        <a-form-item label="名称前缀" name="namePrefix">
          <a-input
            v-model:value="formData.namePrefix"
            placeholder="请输入名称前缀，会自动补充序号"
            allow-clear
          />
        </a-form-item>

        <a-button type="primary" html-type="submit" size="large" block :loading="loading">
          执行任务
        </a-button>
      </a-form>
    </div>
  </section>
</template>

<style scoped>
.batch-page {
  max-width: 720px;
  margin: 0 auto;
  padding: 16px 0 32px;
}

.page-title {
  margin: 0 0 16px;
  color: #0e2a47;
  font-size: 24px;
  font-weight: 800;
}

.page-card {
  padding: 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.page-tip {
  margin: 0 0 24px;
  padding: 12px 16px;
  color: #4d6480;
  font-size: 13px;
  line-height: 1.6;
  background: #f7fbff;
  border-radius: 12px;
}

.count-hint {
  margin-left: 10px;
  color: #8aa3bf;
  font-size: 12px;
}

@media (max-width: 768px) {
  .batch-page {
    padding: 8px 0 24px;
  }

  .page-card {
    padding: 16px;
  }
}
</style>
