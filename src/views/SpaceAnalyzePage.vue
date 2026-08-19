<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import SpaceCategoryAnalyze from '@/components/analyze/SpaceCategoryAnalyze.vue'
import SpaceRankAnalyze from '@/components/analyze/SpaceRankAnalyze.vue'
import SpaceSizeAnalyze from '@/components/analyze/SpaceSizeAnalyze.vue'
import SpaceTagAnalyze from '@/components/analyze/SpaceTagAnalyze.vue'
import SpaceUsageAnalyze from '@/components/analyze/SpaceUsageAnalyze.vue'
import SpaceUserAnalyze from '@/components/analyze/SpaceUserAnalyze.vue'
import { useLoginUserStore } from '@/stores/loginUser'

const route = useRoute()
const loginUserStore = useLoginUserStore()

const spaceId = computed(() =>
  typeof route.query.spaceId === 'string' ? route.query.spaceId : undefined,
)
const queryAll = computed(() => route.query.queryAll !== undefined)
const queryPublic = computed(() => route.query.queryPublic !== undefined)
const isAdmin = computed(() => loginUserStore.loginUser.userRole === 'admin')
</script>

<template>
  <section id="spaceAnalyzePage" class="analyze-page">
    <h2 class="page-title">
      空间图库分析
      <span v-if="queryAll">- 全部空间</span>
      <span v-else-if="queryPublic">- 公共图库</span>
      <span v-else-if="spaceId">
        -
        <a :href="`/space/${spaceId}`" target="_blank" rel="noopener noreferrer">
          空间 {{ spaceId }}
        </a>
      </span>
      <span v-else>- 未指定范围</span>
    </h2>

    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :md="12">
        <SpaceUsageAnalyze
          :space-id="spaceId"
          :query-all="queryAll"
          :query-public="queryPublic"
        />
      </a-col>
      <a-col :xs="24" :md="12">
        <SpaceCategoryAnalyze
          :space-id="spaceId"
          :query-all="queryAll"
          :query-public="queryPublic"
        />
      </a-col>
      <a-col :xs="24" :md="12">
        <SpaceTagAnalyze
          :space-id="spaceId"
          :query-all="queryAll"
          :query-public="queryPublic"
        />
      </a-col>
      <a-col :xs="24" :md="12">
        <SpaceSizeAnalyze
          :space-id="spaceId"
          :query-all="queryAll"
          :query-public="queryPublic"
        />
      </a-col>
      <a-col :xs="24" :md="12">
        <SpaceUserAnalyze
          :space-id="spaceId"
          :query-all="queryAll"
          :query-public="queryPublic"
        />
      </a-col>
      <a-col v-if="isAdmin" :xs="24" :md="12">
        <SpaceRankAnalyze
          :space-id="spaceId"
          :query-all="queryAll"
          :query-public="queryPublic"
        />
      </a-col>
    </a-row>
  </section>
</template>

<style scoped>
.analyze-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 0 32px;
}

.page-title {
  margin: 0 0 16px;
  color: #0e2a47;
  font-size: 24px;
  font-weight: 800;
}

@media (max-width: 768px) {
  .analyze-page {
    padding: 8px 0 24px;
  }

  .page-title {
    font-size: 19px;
  }
}
</style>
