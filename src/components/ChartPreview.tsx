import ReactECharts from 'echarts-for-react'
import type { EChartsOption } from 'echarts'

const previewOption: EChartsOption = {
  aria: { enabled: true },
  grid: { top: 24, right: 20, bottom: 28, left: 42 },
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: ['2019', '2020', '2021', '2022', '2023'],
    boundaryGap: false,
  },
  yAxis: { type: 'value' },
  series: [
    {
      type: 'line',
      data: [100, 91, 98, 105, 108],
      smooth: true,
      lineStyle: { color: '#007a87', width: 3 },
      itemStyle: { color: '#007a87' },
    },
  ],
}

export function ChartPreview() {
  return (
    <section className="chart-card" aria-labelledby="preview-heading">
      <div>
        <p className="eyebrow">Chart rendering check</p>
        <h2 id="preview-heading">ECharts is ready</h2>
      </div>
      <ReactECharts option={previewOption} style={{ height: '280px', width: '100%' }} />
    </section>
  )
}

