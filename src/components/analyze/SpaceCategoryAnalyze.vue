<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import '@/utils/echarts'
import { getSpaceCategoryAnalyze } from '@/api/spaceController'
import { CHART_COLORS } from '@/utils/echarts'

interface Props {
  queryAll?: boolean
  queryPublic?: boolean
  spaceId?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  queryAll: false,
  queryPublic: false,
})

const dataList = ref<API.SpaceCategoryAnalyzeResponse[]>([])
const loading = ref(true)

async function fetchData() {
  loading.value = true
  try {
    const res = await getSpaceCategoryAnalyze({
      queryAll: props.queryAll,
      queryPublic: props.queryPublic,
      spaceId: props.spaceId as unknown as number,
    })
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
  const categories = dataList.value.map((item) => item.category ?? '未分类')
  const countData = dataList.value.map((item) => item.count ?? 0)
  const sizeData = dataList.value.map((item) =>
    ((item.totalSize ?? 0) / 1024 / 1024).toFixed(2),
  )
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['图片数量', '图片总大小'], top: 'bottom' },
    grid: { left: 48, right: 56, top: 28, bottom: 56 },
    xAxis: { type: 'category', data: categories, axisLabel: { color: '#4d6480' } },
    yAxis: [
      {
        type: 'value',
        name: '图片数量',
        axisLine: { show: true, lineStyle: { color: CHART_COLORS[0] } },
        axisLabel: { color: '#4d6480' },
      },
      {
        type: 'value',
        name: '图片总大小 (MB)',
        position: 'right',
        splitLine: { show: false },
        axisLabel: { color: '#4d6480' },
      },
    ],
    series: [
      {
        name: '图片数量',
        type: 'bar',
        data: countData,
        yAxisIndex: 0,
        barMaxWidth: 24,
        itemStyle: { color: CHART_COLORS[0], borderRadius: [4, 4, 0, 0] },
      },
      {
        name: '图片总大小',
        type: 'bar',
        data: sizeData,
        yAxisIndex: 1,
        barMaxWidth: 24,
        itemStyle: { color: CHART_COLORS[1], borderRadius: [4, 4, 0, 0] },
      },
    ],
  }
})

watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-category-analyze">
    <a-card title="图库分类占用" :loading="loading">
      <v-chart v-if="dataList.length > 0" :option="options" style="height: 320px" />
      <a-empty v-else description="暂无分类数据" class="chart-empty" />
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
