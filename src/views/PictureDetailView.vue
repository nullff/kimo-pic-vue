<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  SearchOutlined,
  ShareAltOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { deletePicture, getPictureVoById } from '@/api/pictureController'
import PictureReviewModal from '@/components/PictureReviewModal.vue'
import ShareModal from '@/components/ShareModal.vue'
import { PIC_REVIEW_STATUS_ENUM } from '@/constants/picture'
import { SPACE_PERMISSION_ENUM } from '@/constants/space'
import { useLoginUserStore } from '@/stores/loginUser'
import { downloadImage, formatSize, toHexColor } from '@/utils'

type PictureVOWithColor = API.PictureVO & { picColor?: string }

const props = defineProps<{ id: string }>()
const router = useRouter()
const loginUserStore = useLoginUserStore()

const loading = ref(true)
const notFound = ref(false)
const downloading = ref(false)
const deleting = ref(false)
const reviewModalOpen = ref(false)
const reviewTargetId = ref<string | number>()
const reviewTargetStatus = ref<number>()
const picture = ref<PictureVOWithColor>()
const shareModalRef = ref<InstanceType<typeof ShareModal> | null>(null)
const shareLink = ref('')

const isAdmin = computed(() => loginUserStore.loginUser.userRole === 'admin')
const pictureColor = computed(() => toHexColor(picture.value?.picColor))

const permissionList = computed(() => picture.value?.permissionList ?? [])

const canEdit = computed(() => {
  const loginUser = loginUserStore.loginUser
  if (!loginUser.id) {
    return false
  }
  const user = picture.value?.user
  if (permissionList.value.length > 0) {
    // 空间内图片：严格按后端权限列表
    return permissionList.value.includes(SPACE_PERMISSION_ENUM.PICTURE_EDIT)
  }
  // 公共图库图片：本人或管理员可编辑
  return loginUser.id === user?.id || loginUser.userRole === 'admin'
})

const canDelete = computed(() => {
  const loginUser = loginUserStore.loginUser
  if (!loginUser.id) {
    return false
  }
  const user = picture.value?.user
  if (permissionList.value.length > 0) {
    // 空间内图片：严格按后端权限列表
    return permissionList.value.includes(SPACE_PERMISSION_ENUM.PICTURE_DELETE)
  }
  // 公共图库图片：本人或管理员可删除
  return loginUser.id === user?.id || loginUser.userRole === 'admin'
})

async function fetchPictureDetail() {
  loading.value = true
  notFound.value = false
  try {
    // 后端 Long id 以字符串返回，不能转 Number，否则会丢失精度
    const res = await getPictureVoById({ id: props.id as unknown as number })
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
    } else {
      notFound.value = true
    }
  } catch {
    notFound.value = true
  } finally {
    loading.value = false
  }
}

function doEdit() {
  const id = picture.value?.id
  if (!id) {
    return
  }
  router.push({
    path: '/add_picture',
    query: {
      id: String(id),
      ...(picture.value?.spaceId ? { spaceId: String(picture.value.spaceId) } : {}),
    },
  })
}

function doDelete() {
  const id = picture.value?.id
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
      deleting.value = true
      try {
        const res = await deletePicture({ id })
        if (res.data.code === 0) {
          message.success('删除成功')
          router.replace('/')
        } else {
          message.error(`删除失败，${res.data.message ?? '未知错误'}`)
        }
      } finally {
        deleting.value = false
      }
    },
  })
}

function openReview(reviewStatus: number) {
  const id = picture.value?.id
  if (!id) {
    return
  }
  reviewTargetId.value = id
  reviewTargetStatus.value = reviewStatus
  reviewModalOpen.value = true
}

async function doDownload() {
  downloading.value = true
  try {
    downloadImage(picture.value?.url, picture.value?.name || 'picture')
  } finally {
    downloading.value = false
  }
}

function doSearchPicture() {
  const id = picture.value?.id
  if (!id) {
    return
  }
  window.open(`/search_picture?pictureId=${id}`, '_blank', 'noopener')
}

function doShare() {
  const id = picture.value?.id
  if (!id) {
    return
  }
  shareLink.value = `${window.location.protocol}//${window.location.host}/picture/${id}`
  shareModalRef.value?.openModal()
}

onMounted(fetchPictureDetail)
watch(
  () => props.id,
  () => {
    fetchPictureDetail()
  },
)
</script>

<template>
  <section class="detail-page">
    <a-skeleton v-if="loading" active :paragraph="{ rows: 8 }" />

    <a-empty v-else-if="notFound || !picture" description="图片不存在或已删除">
      <a-button type="primary" @click="router.push('/')">返回首页</a-button>
    </a-empty>

    <a-row v-else :gutter="[16, 16]">
      <a-col :xs="24" :md="16" :xl="18">
        <div class="detail-card image-card">
          <a-image :src="picture.url" :alt="picture.name || '图片'" class="detail-image" />
        </div>
      </a-col>

      <a-col :xs="24" :md="8" :xl="6">
        <div class="detail-card info-card">
          <h1 class="picture-name">{{ picture.name || '未命名' }}</h1>

          <a-descriptions :column="1" class="picture-info">
            <a-descriptions-item label="作者">
              <a-space :size="8">
                <a-avatar :size="24" :src="picture.user?.userAvatar || undefined">
                  <template #icon>
                    <UserOutlined />
                  </template>
                </a-avatar>
                <span>{{ picture.user?.userName ?? '未知' }}</span>
              </a-space>
            </a-descriptions-item>

            <a-descriptions-item label="简介">
              {{ picture.introduction || '-' }}
            </a-descriptions-item>

            <a-descriptions-item label="分类">
              {{ picture.category || '默认' }}
            </a-descriptions-item>

            <a-descriptions-item label="标签">
              <a-space :size="[0, 4]" wrap>
                <a-tag v-for="tag in picture.tags ?? []" :key="tag">{{ tag }}</a-tag>
                <span v-if="!picture.tags?.length">-</span>
              </a-space>
            </a-descriptions-item>

            <a-descriptions-item label="格式">
              {{ picture.picFormat ?? '-' }}
            </a-descriptions-item>

            <a-descriptions-item label="宽度">
              {{ picture.picWidth ?? '-' }}
            </a-descriptions-item>

            <a-descriptions-item label="高度">
              {{ picture.picHeight ?? '-' }}
            </a-descriptions-item>

            <a-descriptions-item label="宽高比">
              {{ picture.picScale ?? '-' }}
            </a-descriptions-item>

            <a-descriptions-item label="大小">
              {{ formatSize(picture.picSize) }}
            </a-descriptions-item>

            <a-descriptions-item label="主色调">
              <a-space :size="8">
                {{ pictureColor || '-' }}
                <div
                  v-if="pictureColor"
                  class="color-block"
                  :style="{ backgroundColor: pictureColor }"
                />
              </a-space>
            </a-descriptions-item>
          </a-descriptions>

          <div class="action-bar">
            <a-space class="download-row">
              <a-button type="primary" block :loading="downloading" @click="doDownload">
                <template #icon>
                  <DownloadOutlined />
                </template>
                下载图片
              </a-button>
              <a-button type="primary" ghost block @click="doShare">
                <template #icon>
                  <ShareAltOutlined />
                </template>
                分享
              </a-button>
            </a-space>

            <a-button block @click="doSearchPicture">
              <template #icon>
                <SearchOutlined />
              </template>
              以图搜图
            </a-button>

            <a-space class="edit-actions" :size="12">
              <a-button v-if="canEdit" @click="doEdit">
                <template #icon>
                  <EditOutlined />
                </template>
                编辑
              </a-button>
              <a-button v-if="canDelete" danger :loading="deleting" @click="doDelete">
                <template #icon>
                  <DeleteOutlined />
                </template>
                删除
              </a-button>
            </a-space>

            <a-space v-if="isAdmin" class="review-actions" :size="12">
              <a-button @click="openReview(PIC_REVIEW_STATUS_ENUM.PASS)">通过审核</a-button>
              <a-button danger @click="openReview(PIC_REVIEW_STATUS_ENUM.REJECT)"
                >拒绝审核</a-button
              >
            </a-space>
          </div>
        </div>
      </a-col>
    </a-row>

    <PictureReviewModal
      v-model:open="reviewModalOpen"
      :picture-id="reviewTargetId"
      :review-status="reviewTargetStatus"
    />
    <ShareModal ref="shareModalRef" :link="shareLink" />
  </section>
</template>

<style scoped>
.detail-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 0 32px;
}

.detail-card {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.image-card {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 420px;
  padding: 24px;
  background: linear-gradient(180deg, #eaf6ff 0%, #ffffff 100%);
}

.detail-image {
  max-width: 100%;
  max-height: 600px;
  object-fit: contain;
}

.info-card {
  padding: 24px;
}

.picture-name {
  margin: 0 0 20px;
  color: #0e2a47;
  font-size: 22px;
  font-weight: 800;
}

.picture-info {
  margin-bottom: 24px;
}

.action-bar {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.download-row {
  display: flex;
  width: 100%;
}

.edit-actions {
  display: flex;
}

.review-actions {
  display: flex;
}

.color-block {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 1px solid #e8f1fb;
  border-radius: 4px;
}

@media (max-width: 768px) {
  .detail-page {
    padding: 8px 0 24px;
  }

  .image-card {
    min-height: 260px;
    padding: 16px;
  }

  .info-card {
    padding: 16px;
  }
}
</style>
