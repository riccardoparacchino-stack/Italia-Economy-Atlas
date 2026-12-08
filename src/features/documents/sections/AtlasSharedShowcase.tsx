import { useState } from 'react'
import { Line, LineChart, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import { ChartFloatingToolbar } from '@/components/ChartFloatingToolbar'
import { TerritoryPickerList } from '@/components/TerritoryPickerList'
import { ZoomableChartPanel } from '@/components/ZoomableChartPanel'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import type { DemoItem } from '../ComponentDemoCard'

const sampleTrend = [
  { year: 2021, value: 103.4 },
  { year: 2022, value: 108.9 },
  { year: 2023, value: 112.2 },
  { year: 2024, value: 114.6 },
  { year: 2025, value: 116.1 },
]

const sampleChartConfig: ChartConfig = {
  value: {
    label: 'Indice demo (2015=100)',
    color: 'var(--chart-3)',
  },
}

function ChartFloatingToolbarDemo() {
  const [zoom, setZoom] = useState(100)
  const [fullscreen, setFullscreen] = useState(false)
  return (
    <div className="space-y-2">
      <ChartFloatingToolbar
        canZoomIn={zoom < 200}
        canZoomOut={zoom > 100}
        isFullscreen={fullscreen}
        onCenterView={() => setZoom(100)}
        onShare={() => toast.success('Link demo copiato')}
        onToggleFullscreen={() => setFullscreen((f) => !f)}
        onZoomIn={() => setZoom((z) => Math.min(200, z + 25))}
        onZoomOut={() => setZoom((z) => Math.max(100, z - 25))}
        zoomPercent={zoom}
      />
      <p className="text-xs text-muted-foreground">
        Zoom: {zoom}% · Stato fullscreen simulato: {fullscreen ? 'attivo' : 'off'}
      </p>
    </div>
  )
}

function TerritoryPickerListDemo() {
  const [selectedId, setSelectedId] = useState('ITC4')
  return (
    <div className="h-72 overflow-hidden rounded-xl border border-border p-3">
      <TerritoryPickerList
        ariaLabel="Seleziona un territorio di esempio"
        emptyMessage="Nessun territorio."
        idPrefix="demo-picker"
        items={[
          {
            id: 'ITC4',
            name: 'Lombardia',
            subtitle: 'ITC4 · Italia',
            metrics: [
              { label: 'Occupazione', value: '69,7%' },
              { label: 'Disoccupazione', value: '3,9%' },
            ],
          },
          {
            id: 'ITH1',
            name: 'Bolzano/Bozen',
            subtitle: 'ITH1 · Italia',
            metrics: [
              { label: 'Occupazione', value: '75,4%' },
              { label: 'Disoccupazione', value: '2,1%' },
            ],
          },
        ]}
        onSelect={setSelectedId}
        selectedId={selectedId}
        subtitle={`Selezionato: ${selectedId}`}
        title="Territori di esempio"
      />
    </div>
  )
}

function ZoomableChartPanelDemo() {
  return (
    <div className="rounded-xl border border-border p-4">
      <ZoomableChartPanel
        description="Pannello condiviso con zoom, schermo intero e copia link."
        hasObservations
        hasSelection
        title="Andamento dimostrativo · ITC4"
        viewportClassName="h-64 min-h-52"
      >
        {(chartSize) => (
          <ChartContainer
            className="aspect-auto min-h-full min-w-full"
            config={sampleChartConfig}
            style={{ width: chartSize, height: chartSize }}
          >
            <LineChart data={sampleTrend} margin={{ top: 12, right: 20, left: 0, bottom: 8 }}>
              <XAxis dataKey="year" tickLine={false} />
              <YAxis domain={[100, 120]} tickLine={false} width={44} />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                dataKey="value"
                dot={false}
                stroke="var(--color-value)"
                strokeWidth={2.5}
                type="linear"
              />
            </LineChart>
          </ChartContainer>
        )}
      </ZoomableChartPanel>
    </div>
  )
}

export const atlasSharedDemos: DemoItem[] = [
  {
    id: 'chart-floating-toolbar',
    name: 'ChartFloatingToolbar',
    category: 'atlas',
    sourcePath: 'components/ChartFloatingToolbar.tsx',
    description: 'Toolbar flottante condivisa per zoom, reset vista, fullscreen e share.',
    render: () => <ChartFloatingToolbarDemo />,
  },
  {
    id: 'territory-picker-list',
    name: 'TerritoryPickerList',
    category: 'atlas',
    sourcePath: 'components/TerritoryPickerList.tsx',
    description: 'Lista selezionabile condivisa con RadioGroup e metriche KPI.',
    render: () => <TerritoryPickerListDemo />,
  },
  {
    id: 'zoomable-chart-panel',
    name: 'ZoomableChartPanel',
    category: 'atlas',
    sourcePath: 'components/ZoomableChartPanel.tsx',
    description: 'Contenitore grafico condiviso con toolbar, zoom e stati vuoti.',
    wide: true,
    render: () => <ZoomableChartPanelDemo />,
  },
]
