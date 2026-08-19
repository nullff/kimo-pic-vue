<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { message } from 'ant-design-vue'
import type { EChartsOption } from 'echarts'
import VChart from 'vue-echarts'
import '@/utils/echarts'
import { getSpaceUserAnalyze } from '@/api/spaceController'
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

const dataList = ref<API.SpaceUserAnalyzeResponse[]>([])
const loading = ref(true)
const userId = ref<string>()
const timeDimension = ref('day')

const timeDimensionOptions = [
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
]

async function fetchData() {
  loading.value = true
  try {
    const res = await getSpaceUserAnalyze({
      queryAll: props.queryAll,
      queryPublic: props.queryPublic,
      spaceId: props.spaceId as unknown as number,
      timeDimension: timeDimension.value,
      userId: userId.value ? (userId.value as unknown as number) : undefined,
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
  const periods = dataList.value.map((item) => item.period ?? '')
  const counts = dataList.value.map((item) => item.count ?? 0)
  return {
    tooltip: { trigger: 'axis' },
    grid: { left: 44, right: 24, top: 32, bottom: 48 },
    xAxis: { type: 'category', data: periods, name: '时间区间', axisLabel: { color: '#4d6480' } },
    yAxis: { type: 'value', name: '上传数量', axisLabel: { color: '#4d6480' } },
    series: [
      {
        name: '上传数量',
        type: 'line',
        data: counts,
        smooth: true,
        symbolSize: 6,
        lineStyle: { width: 3, color: CHART_COLORS[0] },
        itemStyle: { color: CHART_COLORS[0] },
        areaStyle: { color: 'rgba(46, 107, 230, 0.08)' },
        emphasis: { focus: 'series' },
      },
    ],
  }
})

function doSearch(value: string) {
  userId.value = value || undefined
}

watchEffect(() => {
  fetchData()
})
</script>

<template>
  <div class="space-user-analyze">
    <a-card title="用户上传分析" :loading="loading">
      <template #extra>
        <a-space wrap class="user-analyze-extra">
          <a-segmented
            v-model:value="timeDimension"
            :options="timeDimensionOptions"
            size="small"
          />
          <a-input-search
            placeholder="请输入用户 ID"
            enter-button="搜索用户"
            size="small"
            @search="doSearch"
          />
        </a-space>
      </template>
      <v-chart v-if="dataList.length > 0" :option="options" style="height: 320px" />
      <a-empty v-else description="暂无上传数据" class="chart-empty" />
    </a-card>
  </div>
</template>

<style scoped>
.user-analyze-extra {
  justify-content: flex-end;
}

.chart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 320px;
  margin: 0;
}
</style>
