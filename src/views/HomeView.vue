<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { listPictureTagCategory, listPictureVoByPage } from '@/api/pictureController'

const router = useRouter()
const loading = ref(false)
const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const searchParams = reactive<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})
const categoryList = ref<string[]>([])
const selectedCategory = ref('all')
const tagList = ref<string[]>([])
const selectedTagList = ref<string[]>([])

function parseTags(tags?: string[] | string): string[] {
  if (Array.isArray(tags)) {
    return tags
  }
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

const pagination = computed(() => ({
  current: searchParams.current ?? 1,
  pageSize: searchParams.pageSize ?? 12,
  total: total.value,
  onChange: (page: number, pageSize: number) => {
    searchParams.current = page
    searchParams.pageSize = pageSize
    fetchData()
  },
}))

async function fetchData() {
  loading.value = true
  try {
    const params: API.PictureQueryRequest = { ...searchParams, tags: [] }
    if (selectedCategory.value !== 'all') {
      params.category = selectedCategory.value
    }
    const selectedTags: string[] = []
    selectedTagList.value.forEach((checked, index) => {
      if (checked && tagList.value[index]) {
        selectedTags.push(tagList.value[index])
      }
    })
    params.tags = selectedTags
    const res = await listPictureVoByPage(params)
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = Number(res.data.data.total ?? 0)
    } else {
      message.error(`获取图片失败，${res.data.message ?? '未知错误'}`)
    }
  } finally {
    loading.value = false
  }
}

function doSearch() {
  searchParams.current = 1
  fetchData()
}

async function getTagCategoryOptions() {
  const res = await listPictureTagCategory()
  if (res.data.code === 0 && res.data.data) {
    categoryList.value = res.data.data.categoryList ?? []
    tagList.value = res.data.data.tagList ?? []
  } else {
    message.error(`加载分类标签失败，${res.data.message ?? '未知错误'}`)
  }
}

function doClickPicture(picture: API.PictureVO) {
  router.push({ path: `/picture/${picture.id}` })
}

function goCreate() {
  router.push({ path: '/add_picture' })
}

onMounted(() => {
  getTagCategoryOptions()
  fetchData()
})
</script>

<template>
  <section class="hero">
    <div class="hero-cloud hero-cloud-1" aria-hidden="true"></div>
    <div class="hero-cloud hero-cloud-2" aria-hidden="true"></div>

    <p class="hero-eyebrow">KIMOJU · 云图库</p>
    <h1 class="hero-title">你的图片，值得一片云</h1>
    <p class="hero-subtitle">安全托管、随时取用。把散落在设备里的每一张图，收进云端自己的图库。</p>
    <div class="hero-actions">
      <a-button type="primary" size="large" @click="goCreate">创建图片</a-button>
      <a-button
        size="large"
        href="https://github.com/nullff"
        target="_blank"
        rel="noopener noreferrer"
      >
        查看源码
      </a-button>
    </div>
  </section>

  <section class="gallery">
    <div class="search-bar">
      <a-input-search
        v-model:value="searchParams.searchText"
        placeholder="从海量图片中搜索"
        enter-button="搜索"
        size="large"
        @search="doSearch"
      />
    </div>

    <a-tabs v-model:activeKey="selectedCategory" class="category-tabs" @change="doSearch">
      <a-tab-pane key="all" tab="全部" />
      <a-tab-pane v-for="category in categoryList" :key="category" :tab="category" />
    </a-tabs>

    <div class="tag-bar">
      <span class="tag-label">标签：</span>
      <a-space :size="[0, 8]" wrap>
        <a-checkable-tag
          v-for="(tag, index) in tagList"
          :key="tag"
          v-model:checked="selectedTagList[index]"
          @change="doSearch"
        >
          {{ tag }}
        </a-checkable-tag>
      </a-space>
    </div>

    <a-list
      :grid="{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 5, xxl: 6 }"
      :data-source="dataList"
      :pagination="pagination"
      :loading="loading"
      class="picture-list"
    >
      <template #renderItem="{ item }">
        <a-list-item class="picture-item">
          <a-card hoverable class="picture-card" @click="doClickPicture(item)">
            <template #cover>
              <img
                :src="item.url"
                :alt="item.name || '图片'"
                class="picture-cover"
                loading="lazy"
              />
            </template>
            <a-card-meta :title="item.name || '未命名'">
              <template #description>
                <div class="picture-tags">
                  <a-tag color="green">{{ item.category || '默认' }}</a-tag>
                  <a-tag v-for="tag in parseTags(item.tags)" :key="tag">{{ tag }}</a-tag>
                </div>
              </template>
            </a-card-meta>
          </a-card>
        </a-list-item>
      </template>
    </a-list>

    <a-empty v-if="!loading && dataList.length === 0" description="还没有图片，快去创建第一张吧" />
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: 44px 20px 40px;
  text-align: center;
  background: linear-gradient(180deg, #dceeff 0%, #f2f9ff 72%, #ffffff 100%);
  border-radius: 24px;
}

.hero-cloud {
  position: absolute;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  filter: blur(2px);
  animation: cloud-float 9s ease-in-out infinite;
}

.hero-cloud-1 {
  top: 32px;
  left: 8%;
  width: 160px;
  height: 48px;
}

.hero-cloud-2 {
  top: 76px;
  right: 12%;
  width: 100px;
  height: 32px;
  animation-delay: -3s;
}

.hero-eyebrow {
  margin: 0 0 12px;
  color: #2e6be6;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.16em;
}

.hero-title {
  margin: 0 0 12px;
  color: #0e2a47;
  font-size: clamp(26px, 4vw, 38px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.hero-subtitle {
  max-width: 560px;
  margin: 0 auto 20px;
  color: #4d6480;
  font-size: 15px;
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.gallery {
  padding: 24px 0 8px;
}

.search-bar {
  max-width: 480px;
  margin: 0 auto 8px;
}

.category-tabs {
  margin-bottom: 8px;
}

.tag-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 24px;
}

.tag-label {
  flex-shrink: 0;
  color: #4d6480;
  font-size: 14px;
}

.picture-list {
  margin-bottom: 24px;
}

.picture-item {
  padding: 0 !important;
}

.picture-card {
  cursor: pointer;
}

.picture-cover {
  height: 180px;
  width: 100%;
  object-fit: cover;
}

.picture-tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

@keyframes cloud-float {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-cloud {
    animation: none;
  }
}

@media (max-width: 768px) {
  .hero {
    padding: 36px 16px 32px;
  }

  .gallery {
    padding-top: 16px;
  }
}
</style>
