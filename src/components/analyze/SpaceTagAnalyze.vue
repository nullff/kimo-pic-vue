<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import '@/utils/echarts'
import { getSpaceTagAnalyze } from '@/api/spaceController'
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

const dataList = ref<API.SpaceTagAnalyzeResponse[]>([])
const loading = ref(true)

async function fetchData() {
  loading.value = true
  try {
    const res = await getSpaceTagAnalyze({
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

const options = computed(() => {
  const tagData = dataList.value.map((item, index) => ({
    name: item.tag ?? '未知标签',
    value: item.count ?? 0,
    itemStyle: { color: CHART_COLORS[index % CHART_COLORS.length] },
  }))
  return {
    tooltip: {
      trigger: 'item',
      formatter: (params: { name: string; value: number }) => `${params.name}: ${params.value} 次`,
    },
    series: [
      {
        type: 'wordCloud',
        gridSize: 10,
        sizeRange: [12, 48],
        rotationRange: [-90, 90],
        rotationStep: 45,
        shape: 'circle',
        width: '100%',
        height: '100%',
        textStyle: {
          fontFamily: 'PingFang SC, Microsoft YaHei, sans-serif',
          fontWeight: 'bold',
        },
        data: tagData,
      },
    ],
  } as EChartsOption
})

watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-tag-analyze">
    <a-card title="图库标签词云" :loading="loading">
      <v-chart v-if="dataList.length > 0" :option="options" style="height: 320px" />
      <a-empty v-else description="暂无标签数据" class="chart-empty" />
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
