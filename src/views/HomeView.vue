<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listPictureVoByPageWithMultiCache } from '@/api/pictureController'
import PictureList from '@/components/PictureList.vue'
import PictureSearchForm from '@/components/PictureSearchForm.vue'

const router = useRouter()
const loading = ref(false)
const dataList = ref<API.PictureVO[]>([])
const total = ref(0)
const searchParams = ref<API.PictureQueryRequest>({
  current: 1,
  pageSize: 12,
  sortField: 'createTime',
  sortOrder: 'descend',
})

async function fetchData() {
  loading.value = true
  try {
    const res = await listPictureVoByPageWithMultiCache({ ...searchParams.value })
    if (res.data.code === 0 && res.data.data) {
      dataList.value = res.data.data.records ?? []
      total.value = Number(res.data.data.total ?? 0)
    }
  } finally {
    loading.value = false
  }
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

function goCreate() {
  router.push({ path: '/add_picture' })
}

onMounted(() => {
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
    <PictureSearchForm @search="onSearch" />

    <PictureList :data-list="dataList" :loading="loading" />

    <a-pagination
      class="picture-pagination"
      v-model:current="searchParams.current"
      v-model:pageSize="searchParams.pageSize"
      :total="total"
      @change="onPageChange"
    />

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

.picture-pagination {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 24px;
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
