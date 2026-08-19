<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import type { EChartsOption } from 'echarts'
import type { ECElementEvent } from 'echarts/core'
import VChart from 'vue-echarts'
import '@/utils/echarts'
import { getSpaceRankAnalyze } from '@/api/spaceController'
import { CHART_COLORS } from '@/utils/echarts'

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: string | number
}

withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

const router = useRouter()
const dataList = ref<API.Space[]>([])
const loading = ref(true)

async function fetchData() {
  loading.value = true
  try {
    const res = await getSpaceRankAnalyze({})
    if (res.data.code === 0) {
      dataList.value = res.data.data ?? []
    } else {
      message.error(`获取数据失败，${res.data.message ?? '未知错误'}`)
    }
  } catch {
    message.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const options = computed<EChartsOption>(() => {
  const spaceNames = dataList.value.map((item) => item.spaceName ?? `空间 ${item.id}`)
  const usageData = dataList.value.map((item) => ({
    value: Number(((item.totalSize ?? 0) / 1024 / 1024).toFixed(2)),
    name: item.spaceName ?? `空间 ${item.id}`,
    spaceId: item.id,
  }))
  return {
    tooltip: { trigger: 'axis', formatter: '{b}<br/>{c} MB' },
    grid: { left: 56, right: 24, top: 28, bottom: 48 },
    xAxis: {
      type: 'category',
      data: spaceNames,
      axisLabel: { color: '#4d6480', interval: 0, rotate: spaceNames.length > 5 ? 24 : 0 },
    },
    yAxis: { type: 'value', name: '空间使用量 (MB)', axisLabel: { color: '#4d6480' } },
    series: [
      {
        name: '空间使用量 (MB)',
        type: 'bar',
        data: usageData,
        barMaxWidth: 32,
        itemStyle: { color: CHART_COLORS[0], borderRadius: [4, 4, 0, 0] },
        emphasis: { itemStyle: { color: CHART_COLORS[1] } },
      },
    ],
  }
})

function handleChartClick(params: ECElementEvent) {
  const spaceId = (params.data as { spaceId?: number } | undefined)?.spaceId
  if (spaceId) {
    router.push(`/space/${spaceId}`)
  }
}

watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-rank-analyze">
    <a-card title="空间使用排行" :loading="loading">
      <v-chart
        v-if="dataList.length > 0"
        :option="options"
        style="height: 320px"
        @click="handleChartClick"
      />
      <a-empty v-else description="暂无排行数据" class="chart-empty" />
    </a-card>
  </div>
</template>

<style scoped>
.chart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 320px;
  margin: 0;
}
</style>
