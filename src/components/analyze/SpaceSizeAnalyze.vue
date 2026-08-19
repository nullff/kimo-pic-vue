<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import '@/utils/echarts'
import { getSpaceSizeAnalyze } from '@/api/spaceController'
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

const dataList = ref<API.SpaceSizeAnalyzeResponse[]>([])
const loading = ref(true)

async function fetchData() {
  loading.value = true
  try {
    const res = await getSpaceSizeAnalyze({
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
  const pieData = dataList.value.map((item, index) => ({
    name: item.sizeRange ?? '未知',
    value: item.count ?? 0,
    itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] },
  }))
  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { top: 'bottom' },
    series: [
      {
        name: '图片大小',
        type: 'pie',
        radius: ['35%', '58%'],
        center: ['50%', '45%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { color: '#4d6480' },
        data: pieData,
      },
    ],
  }
})

watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-size-analyze">
    <a-card title="空间图片大小分析" :loading="loading">
      <v-chart v-if="dataList.length > 0" :option="options" style="height: 320px" />
      <a-empty v-else description="暂无大小数据" class="chart-empty" />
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
