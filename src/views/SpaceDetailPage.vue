<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { BarChartOutlined, EditOutlined, TeamOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { ColorPicker } from 'vue3-colorpicker'
import 'vue3-colorpicker/style.css'
import { listPictureVoByPage, searchPictureByColor } from '@/api/pictureController'
import { getSpaceVoById } from '@/api/spaceController'
import BatchEditPictureModal from '@/components/BatchEditPictureModal.vue'
import PictureList from '@/components/PictureList.vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue'
import { SPACE_LEVEL_MAP, SPACE_PERMISSION_ENUM, SPACE_TYPE_MAP } from '@/constants/space'
import { formatSize } from '@/utils'

const props = defineProps<{ id: string | number }>()

const space = ref<API.SpaceVO>()
const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const loading = ref(true)
const spaceLoading = ref(true)
const colorLoading = ref(false)
const selectedColor = ref('')
const pickerKey = ref(0)
const batchEditPictureModalRef = ref<InstanceType<typeof BatchEditPictureModal> | null>(null)

const searchParams = ref<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})

const spacePercent = computed(() => {
  const maxSize = Number(space.value?.maxSize ?? 0)
  const totalSize = Number(space.value?.totalSize ?? 0)
  if (maxSize <= 0) {
    return 0
  }
  return Math.min(100, Math.round((totalSize * 100) / maxSize))
})

function createPermissionChecker(permission: string) {
  return computed(() => (space.value?.permissionList ?? []).includes(permission))
}

const canManageSpaceUser = createPermissionChecker(SPACE_PERMISSION_ENUM.SPACE_USER_MANAGE)
const canUploadPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_UPLOAD)
const canEditPicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
const canDeletePicture = createPermissionChecker(SPACE_PERMISSION_ENUM.PICTURE_DELETE)

async function fetchSpaceDetail() {
  spaceLoading.value = true
  try {
    const res = await getSpaceVoById({ id: props.id as unknown as number })
    if (res.data.code === 0 && res.data.data) {
      space.value = res.data.data
    } else {
      message.error(`获取空间详情失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('获取空间详情失败')
  } finally {
    spaceLoading.value = false
  }
}

async function fetchData() {
  loading.value = true
  try {
    const res = await listPictureVoByPage({
      spaceId: props.id as unknown as number,
      ...searchParams.value,
    })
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

async function onColorChange(color: string) {
  if (!color) {
    return
  }
  colorLoading.value = true
  try {
    const res = await searchPictureByColor({
      picColor: color,
      spaceId: props.id as unknown as number,
    })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data ?? []
      total.value = dataList.value.length
      searchParams.value.current = 1
    } else {
      message.error(`颜色搜索失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('颜色搜索失败')
  } finally {
    colorLoading.value = false
  }
}

watch(selectedColor, (value) => {
  if (value) {
    onColorChange(value)
  }
})

function clearColor() {
  selectedColor.value = ''
  pickerKey.value += 1
  searchParams.value.current = 1
  fetchData()
}

function doBatchEdit() {
  batchEditPictureModalRef.value?.openModal()
}

function onPageChange(page: number, pageSize: number) {
  searchParams.value.current = page
  searchParams.value.pageSize = pageSize
  fetchData()
}

function onSearch(newSearchParams: API.PictureQueryRequest) {
  searchParams.value = {
    ...searchParams.value,
    ...newSearchParams,
    current: 1,
  }
  fetchData()
}

watch(
  () => props.id,
  () => {
    searchParams.value = {
      current: 1,
      pageSize: 12,
      sortField: 'createTime',
      sortOrder: 'descend',
    }
    fetchSpaceDetail()
    fetchData()
  },
)

onMounted(() => {
  fetchSpaceDetail()
  fetchData()
})
</script>

<template>
  <section class="space-page">
    <a-skeleton v-if="spaceLoading" active :paragraph="{ rows: 3 }" />

    <div v-else-if="space" class="space-card">
      <div class="space-header">
        <div class="space-title-group">
          <h2 class="space-name">
            {{ space.spaceName || '未命名空间' }}（{{ SPACE_TYPE_MAP[space.spaceType ?? 0] ?? '私有空间' }}）
          </h2>
          <a-tag color="purple" class="space-level">
            {{ SPACE_LEVEL_MAP[space.spaceLevel ?? 0] ?? '未知' }}
          </a-tag>
        </div>

        <a-space size="middle" class="space-actions">
          <a-button
            v-if="canUploadPicture"
            type="primary"
            :href="`/add_picture?spaceId=${id}`"
            target="_blank"
          >
            创建图片
          </a-button>
          <a-button
            v-if="canManageSpaceUser"
            type="primary"
            ghost
            :href="`/space_analyze?spaceId=${id}`"
            target="_blank"
          >
            <template #icon>
              <BarChartOutlined />
            </template>
            空间分析
          </a-button>
          <a-button
            v-if="canManageSpaceUser"
            type="primary"
            ghost
            :href="`/spaceUserManage/${id}`"
            target="_blank"
          >
            <template #icon>
              <TeamOutlined />
            </template>
            成员管理
          </a-button>
          <a-button v-if="canEditPicture" @click="doBatchEdit">
            <template #icon>
              <EditOutlined />
            </template>
            批量编辑
          </a-button>
          <a-tooltip
            :title="`占用空间 ${formatSize(Number(space.totalSize))} / ${formatSize(Number(space.maxSize))}`"
          >
            <a-progress type="circle" :percent="spacePercent" :size="42" />
          </a-tooltip>
        </a-space>
      </div>
    </div>

    <div class="picture-area">
      <PictureSearchForm :key="id" @search="onSearch" />

      <div class="color-search-card">
        <span class="color-search-label">按颜色搜索</span>
        <ColorPicker
          :key="pickerKey"
          v-model:pureColor="selectedColor"
          format="hex"
          shape="circle"
          :disable-alpha="true"
          :debounce="300"
        />
        <a-button v-if="selectedColor" size="small" :loading="colorLoading" @click="clearColor">
          清除颜色
        </a-button>
        <span v-else class="color-search-tip">选择颜色后自动搜索空间内主色调相似的图片</span>
      </div>

      <PictureList
        :data-list="dataList"
        :loading="loading"
        show-op
        :can-edit="canEditPicture"
        :can-delete="canDeletePicture"
        @reload="fetchData"
      />

      <a-pagination
        class="space-pagination"
        v-model:current="searchParams.current"
        v-model:pageSize="searchParams.pageSize"
        :total="total"
        :show-total="() => `图片总数 ${total} / ${space?.maxCount ?? '-'}`"
        @change="onPageChange"
      />

      <a-empty
        v-if="!loading && dataList.length === 0"
        description="空间里还没有图片，去创建第一张吧"
      />
    </div>

    <BatchEditPictureModal
      ref="batchEditPictureModalRef"
      :space-id="id"
      :picture-list="dataList"
      @success="fetchData"
    />
  </section>
</template>

<style scoped>
.space-page {
  padding: 8px 0 32px;
}

.space-card {
  margin-bottom: 20px;
  padding: 24px 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.space-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.space-title-group {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.space-name {
  margin: 0;
  color: #0e2a47;
  font-size: 20px;
  font-weight: 800;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.space-level {
  flex-shrink: 0;
}

.space-actions {
  flex-shrink: 0;
}

.space-pagination {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.color-search-card {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  padding: 14px 16px;
  background: #f7fbff;
  border-radius: 14px;
}

.color-search-label {
  flex-shrink: 0;
  color: #0e2a47;
  font-weight: 600;
}

.color-search-tip {
  color: #8aa3bf;
  font-size: 12px;
}

@media (max-width: 768px) {
  .space-card {
    padding: 16px;
  }

  .space-name {
    font-size: 17px;
  }
}
</style>
