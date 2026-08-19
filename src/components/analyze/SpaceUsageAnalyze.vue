<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import { getSpaceUsageAnalyze } from '@/api/spaceController'
import { formatSize } from '@/utils'

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

const data = ref<API.SpaceUsageAnalyzeResponse>({})
const loading = ref(true)

async function fetchData() {
  loading.value = true
  try {
    const res = await getSpaceUsageAnalyze({
      queryAll: props.queryAll,
      queryPublic: props.queryPublic,
      spaceId: props.spaceId as unknown as number,
    })
    if (res.data.code === 0 && res.data.data) {
      data.value = res.data.data
    } else {
      message.error(`获取数据失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-usage-analyze">
    <a-card title="空间资源使用" :loading="loading">
      <a-flex gap="middle" class="usage-flex">
        <div class="usage-item">
          <h4 class="usage-title">存储空间</h4>
          <p class="usage-value">
            {{ formatSize(data.usedSize) }} /
            {{ data.maxSize ? formatSize(data.maxSize) : '无限制' }}
          </p>
          <a-progress
            type="dashboard"
            :percent="data.sizeUsageRatio ?? 0"
            :size="132"
            :stroke-color="data.sizeUsageRatio && data.sizeUsageRatio > 80 ? '#ff4d4f' : '#2E6BE6'"
          />
        </div>
        <div class="usage-item">
          <h4 class="usage-title">图片数量</h4>
          <p class="usage-value">{{ data.usedCount ?? 0 }} / {{ data.maxCount ?? '无限制' }}</p>
          <a-progress
            type="dashboard"
            :percent="data.countUsageRatio ?? 0"
            :size="132"
            :stroke-color="data.countUsageRatio && data.countUsageRatio > 80 ? '#ff4d4f' : '#35C4F0'"
          />
        </div>
      </a-flex>
    </a-card>
  </div>
</template>

<style scoped>
.usage-flex {
  height: 320px;
}

.usage-item {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 8px;
  text-align: center;
}

.usage-title {
  margin: 0 0 10px;
  color: #0e2a47;
  font-size: 14px;
  font-weight: 600;
}

.usage-value {
  margin: 0 0 12px;
  color: #4d6480;
  font-size: 13px;
}
</style>
