<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CloudUploadOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { getPictureVoById, searchPictureByPicture } from '@/api/pictureController'
import { listSpaceVoByPage } from '@/api/spaceController'
import { useLoginUserStore } from '@/stores/loginUser'

const route = useRoute()
const router = useRouter()
const loginUserStore = useLoginUserStore()

const pictureId = computed(() => route.query.pictureId)
const picture = ref<API.PictureVO>()
const dataList = ref<API.ImageSearchResult[]>([])
const loading = ref(false)
const pictureLoading = ref(true)
const pictureNotFound = ref(false)

async function getOldPicture() {
  const id = pictureId.value
  if (!id) {
    pictureNotFound.value = true
    pictureLoading.value = false
    return
  }
  pictureLoading.value = true
  try {
    const res = await getPictureVoById({ id: id as unknown as number })
    if (res.data.code === 0 && res.data.data) {
      picture.value = res.data.data
    } else {
      pictureNotFound.value = true
    }
  } catch {
    pictureNotFound.value = true
  } finally {
    pictureLoading.value = false
  }
}

async function fetchData() {
  const id = pictureId.value
  if (!id) {
    return
  }
  loading.value = true
  try {
    const res = await searchPictureByPicture({ pictureId: id as unknown as number })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data ?? []
    } else {
      message.error(`搜索失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('搜索失败')
  } finally {
    loading.value = false
  }
}

async function handleExtract(item: API.ImageSearchResult) {
  const imageUrl = item.thumbUrl
  if (!imageUrl) {
    message.error('无法提取该图片地址')
    return
  }
  const loginUser = loginUserStore.loginUser
  if (!loginUser.id) {
    message.warning('请先登录')
    router.push('/user/login')
    return
  }
  const res = await listSpaceVoByPage({
    userId: loginUser.id as unknown as number,
    current: 1,
    pageSize: 1,
  })
  if (res.data.code === 0 && res.data.data?.records?.[0]?.id) {
    const spaceId = res.data.data.records[0].id
    window.open(
      `/add_picture?spaceId=${spaceId}&url=${encodeURIComponent(imageUrl)}`,
      '_blank',
      'noopener',
    )
  } else {
    message.warn('请先创建私人空间')
    router.push('/add_space')
  }
}

onMounted(() => {
  getOldPicture()
  fetchData()
})
</script>

<template>
  <section class="search-picture-page">
    <div class="page-header">
      <h2 class="page-title">以图搜图</h2>
      <a-button @click="router.back()">返回</a-button>
    </div>

    <div class="source-card">
      <h3 class="section-title">原图</h3>
      <a-skeleton v-if="pictureLoading" active :paragraph="{ rows: 2 }" />
      <a-empty v-else-if="pictureNotFound || !picture" description="图片不存在或已删除">
        <a-button type="primary" @click="router.push('/')">返回首页</a-button>
      </a-empty>
      <a-card v-else class="source-image-card">
        <template #cover>
          <img
            :src="picture.thumbnailUrl || picture.url"
            :alt="picture.name || '原图'"
            class="source-image"
          />
        </template>
        <a-card-meta :title="picture.name || '未命名'" />
      </a-card>
    </div>

    <div class="result-card">
      <h3 class="section-title">识图结果</h3>
      <a-list
        :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }"
        :data-source="dataList"
        :loading="loading"
      >
        <template #renderItem="{ item }">
          <a-list-item class="result-item">
            <a-card hoverable class="result-card-item">
              <template #cover>
                <a
                  :href="item.fromUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="result-link"
                >
                  <img
                    :src="item.thumbUrl"
                    alt="相似图片"
                    class="result-image"
                    loading="lazy"
                    referrerpolicy="no-referrer"
                  />
                </a>
              </template>
              <template #actions>
                <a-space class="extract-action" @click="handleExtract(item)">
                  <CloudUploadOutlined />
                  提取图片
                </a-space>
              </template>
            </a-card>
          </a-list-item>
        </template>
      </a-list>

      <a-empty
        v-if="!loading && dataList.length === 0"
        description="没有找到相似图片，换一张试试吧"
      />
    </div>
  </section>
</template>

<style scoped>
.search-picture-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 0 32px;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.page-title {
  margin: 0;
  color: #0e2a47;
  font-size: 24px;
  font-weight: 800;
}

.section-title {
  margin: 0 0 12px;
  color: #0e2a47;
  font-size: 16px;
  font-weight: 700;
}

.source-card,
.result-card {
  margin-bottom: 20px;
  padding: 24px 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #e8f1fb;
  border-radius: 20px;
  box-shadow: 0 8px 24px rgba(46, 107, 230, 0.06);
}

.source-image-card {
  max-width: 260px;
  border: 1px solid #e8f1fb;
  border-radius: 16px;
}

.source-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

.result-item {
  padding: 0 !important;
}

.result-link {
  display: block;
  width: 100%;
  text-decoration: none;
}

.result-card-item {
  cursor: pointer;
}

.extract-action {
  color: #2e6be6;
  font-size: 13px;
}

.result-image {
  width: 100%;
  height: 180px;
  object-fit: cover;
}

@media (max-width: 768px) {
  .search-picture-page {
    padding: 8px 0 24px;
  }

  .source-card,
  .result-card {
    padding: 16px;
  }
}
</style>
