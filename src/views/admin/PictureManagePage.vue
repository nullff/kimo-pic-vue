<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { PlusOutlined, SyncOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import {
  deletePicture,
  listPictureByPage,
  refreshPictureListCache,
} from '@/api/pictureController'
import PictureReviewModal from '@/components/PictureReviewModal.vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue'
import { useElementSize } from '@/composables/useElementSize'
import {
  PIC_REVIEW_STATUS_ENUM,
  PIC_REVIEW_STATUS_MAP,
  PIC_REVIEW_STATUS_OPTIONS,
} from '@/constants/picture'

const loading = ref(false)
const refreshing = ref(false)
const dataList = ref<API.Picture[]>([])
const total = ref(0)
const reviewStatus = ref<number>()
const reviewModalOpen = ref(false)
const reviewTargetId = ref<string | number>()
const reviewTargetStatus = ref<number>()
const tableWrapperRef = ref<HTMLDivElement | null>(null)
const { height: tableAreaHeight } = useElementSize(tableWrapperRef)

const tableScrollY = computed(() => Math.max(tableAreaHeight.value - 120, 160))

const searchParams = ref<API.PictureQueryRequest>({
  current: 1,
  pageSize: 10,
  sortField: 'createTime',
  sortOrder: 'descend',
})

const columns: TableColumnsType = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 100 },
  { title: '图片', dataIndex: 'url', key: 'url', width: 140 },
  { title: '名称', dataIndex: 'name', key: 'name', width: 140 },
  { title: '简介', dataIndex: 'introduction', key: 'introduction', ellipsis: true },
  { title: '类型', dataIndex: 'category', key: 'category', width: 100 },
  { title: '标签', dataIndex: 'tags', key: 'tags', width: 160 },
  { title: '图片信息', dataIndex: 'picInfo', key: 'picInfo', width: 180 },
  { title: '用户 ID', dataIndex: 'userId', key: 'userId', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 170 },
  { title: '编辑时间', dataIndex: 'editTime', key: 'editTime', width: 170 },
  { title: '审核信息', dataIndex: 'reviewMessage', key: 'reviewMessage', width: 180 },
  { title: '操作', key: 'action', width: 140 },
]

const pagination = computed(() => ({
  current: searchParams.value.current ?? 1,
  pageSize: searchParams.value.pageSize ?? 10,
  total: total.value,
  showSizeChanger: true,
  showTotal: (t: number) => `共 ${t} 条`,
}))

function parseTags(tags?: string): string[] {
  if (!tags) {
    return []
  }
  try {
    const parsed = JSON.parse(tags)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function formatDateTime(value?: string) {
  if (!value) {
    return '-'
  }
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(value))
}

function formatSize(size?: number) {
  if (!size) {
    return '-'
  }
  return `${(size / 1024).toFixed(2)} KB`
}

function reviewStatusColor(status?: number) {
  if (status === PIC_REVIEW_STATUS_ENUM.PASS) {
    return 'green'
  }
  if (status === PIC_REVIEW_STATUS_ENUM.REJECT) {
    return 'red'
  }
  if (status === PIC_REVIEW_STATUS_ENUM.REVIEWING) {
    return 'orange'
  }
  return 'default'
}

function openReview(record: API.Picture, reviewStatus: number) {
  reviewTargetId.value = record.id
  reviewTargetStatus.value = reviewStatus
  reviewModalOpen.value = true
}

async function fetchData() {
  loading.value = true
  try {
    const res = await listPictureByPage({ ...searchParams.value, nullSpaceId: true })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = Number(res.data.data.total ?? 0)
    } else {
      message.error(`获取数据失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    loading.value = false
  }
}

function onSearch(newSearchParams: API.PictureQueryRequest) {
  searchParams.value = {
    ...searchParams.value,
    ...newSearchParams,
    reviewStatus: reviewStatus.value,
    current: 1,
  }
  fetchData()
}

function onResetSearch() {
  reviewStatus.value = undefined
}

function doTableChange(page: { current?: number; pageSize?: number }) {
  searchParams.value.current = page.current ?? 1
  searchParams.value.pageSize = page.pageSize ?? 10
  fetchData()
}

async function doDelete(id?: number) {
  if (!id) {
    return
  }
  const res = await deletePicture({ id })
  if (res.data.code === 0) {
    message.success('删除成功')
    fetchData()
  } else {
    message.error(`删除失败，${res.data.message ?? '未知错误'}`)
  }
}

async function doRefreshCache() {
  refreshing.value = true
  try {
    const res = await refreshPictureListCache()
    if (res.data.code === 0) {
      message.success('缓存刷新成功')
    } else {
      message.error(`刷新缓存失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('刷新缓存失败')
  } finally {
    refreshing.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <section class="manage-page">
    <div class="manage-card">
      <div class="manage-header">
        <div>
          <h1 class="manage-title">图片管理</h1>
          <p class="manage-desc">维护云图库中的图片内容</p>
        </div>
        <a-space>
          <a-button :loading="refreshing" @click="doRefreshCache">
            <template #icon>
              <SyncOutlined />
            </template>
            刷新缓存
          </a-button>
          <a-button type="primary" href="/add_picture" target="_blank">
            <template #icon>
              <PlusOutlined />
            </template>
            创建图片
          </a-button>
          <a-button type="primary" ghost href="/add_picture/batch" target="_blank">
            批量创建图片
          </a-button>
        </a-space>
      </div>

      <PictureSearchForm @search="onSearch" @reset="onResetSearch">
        <a-form-item label="审核状态">
          <a-select
            v-model:value="reviewStatus"
            :options="PIC_REVIEW_STATUS_OPTIONS"
            placeholder="请选择审核状态"
            style="min-width: 180px"
            allow-clear
          />
        </a-form-item>
      </PictureSearchForm>

      <div ref="tableWrapperRef" class="table-wrapper">
        <a-table
          :columns="columns"
          :data-source="dataList"
          :loading="loading"
          :pagination="pagination"
          :scroll="{ x: 1400, y: tableScrollY }"
          row-key="id"
          @change="doTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.dataIndex === 'url'">
              <a-image
                :src="record.thumbnailUrl || record.url"
                :preview="{ src: record.url }"
                :width="120"
                :height="80"
                style="object-fit: cover; border-radius: 8px"
              />
            </template>

            <template v-else-if="column.dataIndex === 'tags'">
              <a-space :size="[0, 4]" wrap>
                <a-tag v-for="tag in parseTags(record.tags)" :key="tag">{{ tag }}</a-tag>
              </a-space>
            </template>

            <template v-else-if="column.dataIndex === 'picInfo'">
              <div class="pic-info">
                <div>格式：{{ record.picFormat ?? '-' }}</div>
                <div>宽度：{{ record.picWidth ?? '-' }}</div>
                <div>高度：{{ record.picHeight ?? '-' }}</div>
                <div>宽高比：{{ record.picScale ?? '-' }}</div>
                <div>大小：{{ formatSize(record.picSize) }}</div>
              </div>
            </template>

            <template v-else-if="column.dataIndex === 'createTime'">
              {{ formatDateTime(record.createTime) }}
            </template>

            <template v-else-if="column.dataIndex === 'editTime'">
              {{ formatDateTime(record.editTime) }}
            </template>

            <template v-else-if="column.dataIndex === 'reviewMessage'">
              <div class="review-cell">
                <a-tag :color="reviewStatusColor(record.reviewStatus)">
                  {{ PIC_REVIEW_STATUS_MAP[record.reviewStatus] ?? '未知' }}
                </a-tag>
                <div>审核信息：{{ record.reviewMessage || '-' }}</div>
                <div>审核人：{{ record.reviewerId || '-' }}</div>
              </div>
            </template>

            <template v-else-if="column.key === 'action'">
              <a-space wrap>
                <a-button
                  v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.PASS"
                  type="link"
                  size="small"
                  @click="openReview(record, PIC_REVIEW_STATUS_ENUM.PASS)"
                >
                  通过
                </a-button>
                <a-button
                  v-if="record.reviewStatus !== PIC_REVIEW_STATUS_ENUM.REJECT"
                  type="link"
                  size="small"
                  danger
                  @click="openReview(record, PIC_REVIEW_STATUS_ENUM.REJECT)"
                >
                  拒绝
                </a-button>
                <a-button
                  type="link"
                  size="small"
                  :href="`/add_picture?id=${record.id}`"
                  target="_blank"
                >
                  编辑
                </a-button>
                <a-popconfirm title="确定删除该图片吗？" @confirm="doDelete(record.id)">
                  <a-button type="link" size="small" danger>删除</a-button>
                </a-popconfirm>
              </a-space>
            </template>
          </template>
        </a-table>
      </div>
    </div>

    <PictureReviewModal
      v-model:open="reviewModalOpen"
      :picture-id="reviewTargetId"
      :review-status="reviewTargetStatus"
      @success="fetchData"
    />
  </section>
</template>

<style scoped>
.manage-page {
  height: calc(100vh - 206px);
  padding: 8px 0;
}

.manage-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  padding: 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.manage-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.manage-title {
  margin: 0 0 6px;
  color: #0e2a47;
  font-size: 22px;
  font-weight: 800;
}

.manage-desc {
  margin: 0;
  color: #4d6480;
  font-size: 14px;
}

.table-wrapper {
  flex: 1;
  min-height: 0;
}

.pic-info {
  color: #4d6480;
  font-size: 12px;
  line-height: 1.6;
}

.review-cell {
  color: #4d6480;
  font-size: 12px;
  line-height: 1.7;
}

@media (max-width: 768px) {
  .manage-page {
    height: calc(100vh - 280px);
  }

  .manage-card {
    padding: 16px;
  }

  .manage-header {
    align-items: center;
    margin-bottom: 12px;
  }

  .manage-title {
    font-size: 18px;
  }

  .manage-desc {
    display: none;
  }

}
</style>
