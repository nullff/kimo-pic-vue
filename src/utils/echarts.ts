import { use } from 'echarts/core'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
// 词云扩展为副作用注册（echarts-wordcloud 无具名导出）
import 'echarts-wordcloud'

// 集中按需注册 ECharts 模块，分析组件只需副作用引入本文件
use([
  CanvasRenderer,
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent,
])

/** 晴空云图分析色板 */
export const CHART_COLORS = [
  '#2E6BE6',
  '#35C4F0',
  '#61DDAA',
  '#F6BD16',
  '#7262FD',
  '#78D3F8',
  '#9661BC',
  '#FF9845',
]
