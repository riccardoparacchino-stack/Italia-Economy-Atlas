import { useState } from 'react'
import { FolderOpen, WarningCircle } from '@phosphor-icons/react'
import { Line, LineChart, XAxis, YAxis } from 'recharts'
import { toast } from 'sonner'
import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '@/components/ui/item'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { DemoItem } from '../ComponentDemoCard'

const sampleSeries = [
  { year: '2021', value: 64.2 },
  { year: '2022', value: 66.8 },
  { year: '2023', value: 68.1 },
  { year: '2024', value: 69.0 },
  { year: '2025', value: 69.7 },
]

const demoChartConfig: ChartConfig = {
  value: {
    label: 'Occupazione demo (%)',
    color: 'var(--chart-1)',
  },
}

function ProgressDemo() {
  const [value, setValue] = useState(65)
  return (
    <div className="space-y-3">
      <Progress value={value}>
        <div className="flex w-full items-center justify-between">
          <ProgressLabel>Copertura regioni</ProgressLabel>
          <ProgressValue>{() => `${value}%`}</ProgressValue>
        </div>
      </Progress>
      <div className="flex gap-2">
        <Button
          onClick={() => setValue((v) => Math.max(0, v - 15))}
          size="xs"
          variant="outline"
        >
          -15%
        </Button>
        <Button
          onClick={() => setValue((v) => Math.min(100, v + 15))}
          size="xs"
          variant="outline"
        >
          +15%
        </Button>
      </div>
    </div>
  )
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(true)
  return (
    <div className="space-y-3">
      <Button
        onClick={() => setLoading((l) => !l)}
        size="xs"
        variant="outline"
      >
        {loading ? 'Mostra contenuto caricato' : 'Mostra Skeleton'}
      </Button>
      {loading ? (
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ) : (
        <p className="text-sm">Dataset `lfst_r_lfe2emprt` caricato (256 regioni).</p>
      )}
    </div>
  )
}

function SpinnerDemo() {
  const [busy, setBusy] = useState(true)
  return (
    <div className="flex items-center gap-3">
      <Button
        disabled={busy}
        onClick={() => setBusy(true)}
        size="sm"
        variant="outline"
      >
        {busy ? <Spinner /> : null}
        {busy ? 'Sincronizzazione...' : 'Avvia'}
      </Button>
      <Button onClick={() => setBusy((b) => !b)} size="xs" variant="ghost">
        {busy ? 'Ferma' : 'Riprendi'}
      </Button>
    </div>
  )
}

function TableDemo() {
  const [desc, setDesc] = useState(true)
  const rows = [
    { code: 'ITC4', name: 'Lombardia', rate: 69.7 },
    { code: 'ITH1', name: 'Bolzano/Bozen', rate: 75.4 },
    { code: 'ITI4', name: 'Lazio', rate: 63.8 },
  ].sort((a, b) => (desc ? b.rate - a.rate : a.rate - b.rate))

  return (
    <div className="space-y-2">
      <Button onClick={() => setDesc((d) => !d)} size="xs" variant="outline">
        Ordine: {desc ? 'Decrescente' : 'Crescente'}
      </Button>
      <Table>
        <TableCaption>Esempio tabella ordinabile</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>NUTS 2</TableHead>
            <TableHead>Regione</TableHead>
            <TableHead className="text-right">Valore</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.code}>
              <TableCell className="font-medium">{row.code}</TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell className="text-right tabular-nums">
                {row.rate}%
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={2}>Regioni mostrate</TableCell>
            <TableCell className="text-right tabular-nums">
              {rows.length}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

function ChartDemo() {
  const [showDots, setShowDots] = useState(true)
  return (
    <div className="space-y-2">
      <Button
        onClick={() => setShowDots((d) => !d)}
        size="xs"
        variant="outline"
      >
        {showDots ? 'Nascondi punti' : 'Mostra punti'}
      </Button>
      <ChartContainer className="h-44 w-full" config={demoChartConfig}>
        <LineChart data={sampleSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <XAxis dataKey="year" tickLine={false} />
          <YAxis domain={[60, 72]} tickLine={false} width={36} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Line
            dataKey="value"
            dot={showDots}
            stroke="var(--color-value)"
            strokeWidth={2}
            type="linear"
          />
        </LineChart>
      </ChartContainer>
    </div>
  )
}

export const feedbackDataDemos: DemoItem[] = [
  {
    id: 'alert',
    name: 'Alert',
    category: 'feedback',
    sourcePath: 'ui/alert.tsx',
    description: 'Avviso contestuale informativo o di errore.',
    render: () => (
      <div className="space-y-2">
        <Alert>
          <WarningCircle aria-hidden="true" />
          <AlertTitle>Nota territoriale</AlertTitle>
          <AlertDescription>
            Bolzano e Trento sono esposte come unità autonome.
          </AlertDescription>
          <AlertAction>
            <Button
              onClick={() => toast.info('Dettaglio NUTS 2024 aperto')}
              size="xs"
              variant="outline"
            >
              Dettagli
            </Button>
          </AlertAction>
        </Alert>
      </div>
    ),
  },
  {
    id: 'badge',
    name: 'Badge',
    category: 'feedback',
    sourcePath: 'ui/badge.tsx',
    description: 'Etichette compatte per metadati e stati.',
    render: () => (
      <div className="flex flex-wrap gap-2">
        <Badge>Eurostat · 2025</Badge>
        <Badge variant="secondary">NUTS 2</Badge>
        <Badge variant="outline">Annuale</Badge>
        <Badge variant="destructive">Dato parziale</Badge>
      </div>
    ),
  },
  {
    id: 'avatar',
    name: 'Avatar',
    category: 'feedback',
    sourcePath: 'ui/avatar.tsx',
    description: 'Avatar con fallback, badge di stato e gruppo.',
    render: () => (
      <AvatarGroup>
        <Avatar>
          <AvatarFallback>IT</AvatarFallback>
          <AvatarBadge />
        </Avatar>
        <Avatar>
          <AvatarFallback>EU</AvatarFallback>
        </Avatar>
        <AvatarGroupCount>+25</AvatarGroupCount>
      </AvatarGroup>
    ),
  },
  {
    id: 'progress',
    name: 'Progress',
    category: 'feedback',
    sourcePath: 'ui/progress.tsx',
    description: 'Barra di avanzamento con etichetta e controlli.',
    render: () => <ProgressDemo />,
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    category: 'feedback',
    sourcePath: 'ui/skeleton.tsx',
    description: 'Segnaposto animato durante il caricamento.',
    render: () => <SkeletonDemo />,
  },
  {
    id: 'spinner',
    name: 'Spinner',
    category: 'feedback',
    sourcePath: 'ui/spinner.tsx',
    description: 'Indicatore di caricamento compatto.',
    render: () => <SpinnerDemo />,
  },
  {
    id: 'empty',
    name: 'Empty',
    category: 'feedback',
    sourcePath: 'ui/empty.tsx',
    description: 'Stato vuoto strutturato con azione primaria.',
    render: () => (
      <Empty className="border border-dashed border-border p-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <FolderOpen aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>Nessuna regione filtrata</EmptyTitle>
          <EmptyDescription>
            Prova a rimuovere i filtri attivi per visualizzare tutte le regioni.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            onClick={() => toast.success('Filtri reimpostati')}
            size="sm"
            variant="outline"
          >
            Ripristina vista
          </Button>
        </EmptyContent>
      </Empty>
    ),
  },
  {
    id: 'item',
    name: 'Item',
    category: 'feedback',
    sourcePath: 'ui/item.tsx',
    description: 'Riga elenco flessibile con media, testo e azione.',
    render: () => (
      <ItemGroup>
        <Item size="sm" variant="outline">
          <ItemMedia variant="icon">EU</ItemMedia>
          <ItemContent>
            <ItemTitle>Reddito disponibile UE-27</ItemTitle>
            <ItemDescription>Eurostat · nama_10r_2hhinc</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button
              onClick={() => toast('Aperta scheda dataset')}
              size="xs"
              variant="ghost"
            >
              Apri
            </Button>
          </ItemActions>
        </Item>
        <ItemSeparator />
        <Item size="sm" variant="muted">
          <ItemContent>
            <ItemTitle>PIL pro capite Italia</ItemTitle>
            <ItemDescription>21 unità territoriali</ItemDescription>
          </ItemContent>
        </Item>
      </ItemGroup>
    ),
  },
  {
    id: 'kbd',
    name: 'Kbd',
    category: 'feedback',
    sourcePath: 'ui/kbd.tsx',
    description: 'Scorciatoie da tastiera formattate.',
    render: () => (
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span className="flex items-center gap-1.5">
          Sidebar:
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>B</Kbd>
          </KbdGroup>
        </span>
        <span className="flex items-center gap-1.5">
          Cerca:
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </span>
      </div>
    ),
  },
  {
    id: 'table',
    name: 'Table',
    category: 'feedback',
    sourcePath: 'ui/table.tsx',
    description: 'Tabella dati con ordinamento interattivo.',
    render: () => <TableDemo />,
  },
  {
    id: 'chart',
    name: 'Chart',
    category: 'feedback',
    sourcePath: 'ui/chart.tsx',
    description: 'Wrapper Recharts con tooltip, legenda e token tema.',
    render: () => <ChartDemo />,
  },
  {
    id: 'carousel',
    name: 'Carousel',
    category: 'feedback',
    sourcePath: 'ui/carousel.tsx',
    description: 'Carosello scorrevole basato su Embla.',
    render: () => (
      <div className="px-10">
        <Carousel>
          <CarouselContent>
            {['Occupazione 15–64', 'Istruzione 25–64', 'Speranza di vita'].map(
              (slide) => (
                <CarouselItem key={slide}>
                  <div className="flex h-24 items-center justify-center rounded-xl border border-border bg-muted/40 p-4 text-sm font-medium">
                    {slide}
                  </div>
                </CarouselItem>
              ),
            )}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    ),
  },
  {
    id: 'sonner',
    name: 'Toaster (Sonner)',
    category: 'feedback',
    sourcePath: 'ui/sonner.tsx',
    description: 'Notifiche toast integrate con il tema attivo.',
    render: () => (
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => toast.success('Snapshot validato con successo')}
          size="sm"
          variant="outline"
        >
          Toast successo
        </Button>
        <Button
          onClick={() => toast.warning('Copertura parziale nel 2024')}
          size="sm"
          variant="outline"
        >
          Toast avviso
        </Button>
        <Button
          onClick={() => toast.error('Errore di rete simulato')}
          size="sm"
          variant="outline"
        >
          Toast errore
        </Button>
      </div>
    ),
  },
]
