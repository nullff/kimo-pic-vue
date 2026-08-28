<script setup lang="ts">
import {
  DeleteOutlined,
  EditOutlined,
  SearchOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { deletePicture } from '@/api/pictureController'
import PictureTagList from '@/components/PictureTagList.vue'
import ShareModal from '@/components/ShareModal.vue'

interface Props {
  dataList?: API.PictureVO[]
  loading?: boolean
  showOp?: boolean
  canEdit?: boolean
  canDelete?: boolean
}

withDefaults(defineProps<Props>(), {
  dataList: () => [],
  loading: false,
  showOp: false,
  canEdit: false,
  canDelete: false,
})

const emit = defineEmits<{ reload: [] }>()
const router = useRouter()
const shareModalRef = ref<InstanceType<typeof ShareModal> | null>(null)
const shareLink = ref('')

function doClickPicture(picture: API.PictureVO) {
  router.push({ path: `/picture/${picture.id}` })
}

function doSearch(picture: API.PictureVO, e: Event) {
  e.stopPropagation()
  window.open(`/search_picture?pictureId=${picture.id}`, '_blank', 'noopener')
}

function doShare(picture: API.PictureVO, e: Event) {
  e.stopPropagation()
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${picture.id}`
  shareModalRef.value?.openModal()
}

function doEdit(picture: API.PictureVO, e: Event) {
  e.stopPropagation()
  router.push({
    path: '/add_picture',
    query: {
      id: String(picture.id),
      ...(picture.spaceId ? { spaceId: String(picture.spaceId) } : {}),
    },
  })
}

function doDelete(picture: API.PictureVO, e: Event) {
  e.stopPropagation()
  const id = picture.id
  if (!id) {
    return
  }
  Modal.confirm({
    title: '删除图片',
    content: '确定删除这张图片吗？删除后无法恢复。',
    okText: '删除',
    okButtonProps: { danger: true },
    cancelText: '取消',
    onOk: async () => {
      const res = await deletePicture({ id })
      if (res.data.code === 0) {
        message.success('删除成功')
        emit('reload')
      } else {
        message.error(`删除失败，${res.data.message ?? '未知错误'}`)
      }
    },
  })
}

function handleEditClick(picture: API.PictureVO, e: Event) {
  doEdit(picture, e)
}

function handleSearchClick(picture: API.PictureVO, e: Event) {
  doSearch(picture, e)
}

function handleShareClick(picture: API.PictureVO, e: Event) {
  doShare(picture, e)
}

function handleDeleteClick(picture: API.PictureVO, e: Event) {
  doDelete(picture, e)
}
</script>

<template>
  <ShareModal ref="shareModalRef" :link="shareLink" />

  <a-list
    class="picture-list"
    :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }"
    :data-source="dataList"
    :loading="loading"
  >
    <template #renderItem="{ item }">
      <a-list-item class="picture-item">
        <a-card hoverable class="picture-card" @click="doClickPicture(item)">
          <template #cover>
            <img
              :src="item.thumbnailUrl || item.url"
              :alt="item.name || '图片'"
              class="picture-cover"
              loading="lazy"
            />
          </template>
          <a-card-meta :title="item.name || '未命名'">
            <template #description>
              <PictureTagList :category="item.category" :tags="item.tags" />
            </template>
          </a-card-meta>
          <template v-if="showOp" #actions>
            <a-space @click="handleSearchClick(item, $event)">
              <SearchOutlined />
              搜索
            </a-space>
            <a-space @click="handleShareClick(item, $event)">
              <ShareAltOutlined />
              分享
            </a-space>
            <a-space v-if="canEdit" @click="handleEditClick(item, $event)">
              <EditOutlined />
              编辑
            </a-space>
            <a-space v-if="canDelete" @click="handleDeleteClick(item, $event)">
              <DeleteOutlined />
              删除
            </a-space>
          </template>
        </a-card>
      </a-list-item>
    </template>
  </a-list>
</template>

<style scoped>
.picture-item {
  padding: 0 !important;
}

.picture-card {
  cursor: pointer;
}

.picture-card :deep(.ant-card-meta-title) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picture-card :deep(.ant-card-meta-description) {
  height: 24px;
  overflow: hidden;
}

.picture-cover {
  width: 100%;
  height: 180px;
  object-fit: cover;
}
</style>
