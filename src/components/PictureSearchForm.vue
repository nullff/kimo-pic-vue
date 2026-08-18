<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'
import { listPictureTagCategory } from '@/api/pictureController'

const emit = defineEmits<{
  search: [params: API.PictureQueryRequest]
  reset: []
}>()

const searchParams = reactive<API.PictureQueryRequest>({})
const dateRange = ref<[Dayjs, Dayjs] | null>(null)
const categoryOptions = ref<{ value: string; label: string }[]>([])
const tagOptions = ref<{ value: string; label: string }[]>([])

const PIC_FORMAT_OPTIONS = [
  { value: 'jpg', label: 'JPG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'png', label: 'PNG' },
  { value: 'webp', label: 'WEBP' },
  { value: 'gif', label: 'GIF' },
  { value: 'bmp', label: 'BMP' },
]

const rangePresets = [
  { label: '过去 7 天', value: [dayjs().add(-7, 'd'), dayjs()] },
  { label: '过去 14 天', value: [dayjs().add(-14, 'd'), dayjs()] },
  { label: '过去 30 天', value: [dayjs().add(-30, 'd'), dayjs()] },
  { label: '过去 90 天', value: [dayjs().add(-90, 'd'), dayjs()] },
]

function onRangeChange(dates: [Dayjs, Dayjs] | null) {
  if (!dates || dates.length < 2) {
    searchParams.startEditTime = undefined
    searchParams.endEditTime = undefined
  } else {
    searchParams.startEditTime = dates[0].toISOString()
    searchParams.endEditTime = dates[1].toISOString()
  }
}

async function getTagCategoryOptions() {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    tagOptions.value = (res.data.data.tagList ?? []).map((data) => ({
      value: data,
      label: data,
    }))
    categoryOptions.value = (res.data.data.categoryList ?? []).map((data) => ({
      value: data,
      label: data,
    }))
  } else {
    message.error(`加载分类标签失败，${res.data.message ?? '未知错误'}`)
  }
}

function doSearch() {
  emit('search', { ...searchParams })
}

function doClear() {
  Object.keys(searchParams).forEach((key) => {
    ;(searchParams as Record<string, unknown>)[key] = undefined
  })
  dateRange.value = null
  emit('reset')
  emit('search', {
    searchText: undefined,
    name: undefined,
    introduction: undefined,
    category: undefined,
    tags: undefined,
    picWidth: undefined,
    picHeight: undefined,
    picFormat: undefined,
    startEditTime: undefined,
    endEditTime: undefined,
  })
}

onMounted(getTagCategoryOptions)
</script>

<template>
  <div class="picture-search-form">
    <a-form layout="inline" :model="searchParams" @finish="doSearch">
      <a-form-item label="关键词">
        <a-input
          v-model:value="searchParams.searchText"
          placeholder="搜索名称与简介"
          allow-clear
        />
      </a-form-item>

      <a-form-item label="分类">
        <a-auto-complete
          v-model:value="searchParams.category"
          :options="categoryOptions"
          placeholder="请输入分类"
          style="min-width: 180px"
          allow-clear
        />
      </a-form-item>

      <a-form-item label="标签">
        <a-select
          v-model:value="searchParams.tags"
          :options="tagOptions"
          mode="tags"
          placeholder="请输入标签"
          style="min-width: 180px"
          allow-clear
        />
      </a-form-item>

      <slot />

      <a-form-item>
        <a-space>
          <a-button type="primary" html-type="submit">搜索</a-button>
          <a-button @click.prevent="doClear">重置</a-button>
        </a-space>
      </a-form-item>

      <a-collapse ghost class="more-filter">
        <a-collapse-panel key="more" header="更多筛选">
          <div class="more-grid">
            <a-form-item label="编辑时间">
              <a-range-picker
                v-model:value="dateRange"
                show-time
                :presets="rangePresets"
                :placeholder="['开始日期', '结束日期']"
                format="YYYY/MM/DD HH:mm:ss"
                style="width: 380px"
                @change="onRangeChange"
              />
            </a-form-item>

            <a-form-item label="名称">
              <a-input v-model:value="searchParams.name" placeholder="图片名称" allow-clear />
            </a-form-item>

            <a-form-item label="简介">
              <a-input
                v-model:value="searchParams.introduction"
                placeholder="图片简介"
                allow-clear
              />
            </a-form-item>

            <a-form-item label="宽度">
              <a-input-number
                v-model:value="searchParams.picWidth"
                :min="1"
                placeholder="像素"
              />
            </a-form-item>

            <a-form-item label="高度">
              <a-input-number
                v-model:value="searchParams.picHeight"
                :min="1"
                placeholder="像素"
              />
            </a-form-item>

            <a-form-item label="格式">
              <a-select
                v-model:value="searchParams.picFormat"
                :options="PIC_FORMAT_OPTIONS"
                placeholder="图片格式"
                style="min-width: 140px"
                allow-clear
              />
            </a-form-item>
          </div>
        </a-collapse-panel>
      </a-collapse>
    </a-form>
  </div>
</template>

<style scoped>
.picture-search-form {
  padding: 16px;
  background: #f7fbff;
  border-radius: 14px;
  margin-bottom: 20px;
}

.picture-search-form :deep(.ant-form-item) {
  margin-bottom: 12px;
}

.more-filter {
  flex-basis: 100%;
  width: 100%;
  margin-top: 4px;
}

.more-filter :deep(.ant-collapse-header) {
  padding: 8px 0 !important;
  color: #2e6be6;
  font-weight: 600;
}

.more-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
  padding-top: 8px;
}

@media (max-width: 768px) {
  .picture-search-form {
    padding: 12px;
  }
}
</style>
