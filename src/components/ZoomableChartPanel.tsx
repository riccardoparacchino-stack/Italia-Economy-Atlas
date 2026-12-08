import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ChartFloatingToolbar } from '@/components/ChartFloatingToolbar'
import { cn } from '@/lib/utils'

const zoomStep = 25
const maximumZoom = 400

export type ZoomableChartPanelProps = {
  title: string
  description: string
  hasSelection: boolean
  hasObservations: boolean
  emptySelectionMessage?: string
  emptyObservationsMessage?: string
  canZoom?: boolean
  resetZoomKey?: string
  headerExtra?: ReactNode
  footer?: ReactNode
  viewportClassName?: string
  children: (chartSize: string) => ReactNode
}

export function ZoomableChartPanel({
  title,
  description,
  hasSelection,
  hasObservations,
  emptySelectionMessage = 'Seleziona un territorio dall’elenco.',
  emptyObservationsMessage = 'Nessuna osservazione disponibile per questo territorio nel periodo selezionato.',
  canZoom = true,
  resetZoomKey,
  headerExtra,
  footer,
  viewportClassName,
  children,
}: ZoomableChartPanelProps) {
  const [zoomPercent, setZoomPercent] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const fullscreenRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const titleId = useId()

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === fullscreenRef.current)
    }
    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    setZoomPercent(100)
  }, [resetZoomKey])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    if (zoomPercent === 100) {
      viewport.scrollTo({ left: 0, top: 0 })
      return
    }
    requestAnimationFrame(() => {
      viewport.scrollTo({
        left: Math.max(0, (viewport.scrollWidth - viewport.clientWidth) / 2),
        top: Math.max(0, (viewport.scrollHeight - viewport.clientHeight) / 2),
        behavior: 'smooth',
      })
    })
  }, [zoomPercent])

  async function toggleFullscreen() {
    const element = fullscreenRef.current
    if (!element) return
    try {
      if (document.fullscreenElement === element) {
        await document.exitFullscreen()
      } else if (element.requestFullscreen) {
        await element.requestFullscreen()
      } else {
        toast.error('Lo schermo intero non è supportato da questo browser.')
      }
    } catch {
      toast.error('Impossibile modificare la modalità schermo intero.')
    }
  }

  async function sharePage() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API non disponibile')
      }
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link del progetto copiato negli appunti.')
    } catch {
      toast.error('Non è stato possibile copiare il link.')
    }
  }

  function centerView() {
    setZoomPercent(100)
    viewportRef.current?.scrollTo({ left: 0, top: 0, behavior: 'smooth' })
  }

  const chartSize = `${zoomPercent}%`

  return (
    <div
      aria-labelledby={titleId}
      className={cn(
        'relative flex min-h-[36rem] min-w-0 flex-col overflow-auto rounded-xl bg-transparent p-0',
        isFullscreen ? 'h-screen w-screen bg-background p-4 md:p-6' : 'h-full',
      )}
      ref={fullscreenRef}
    >
      <div className="absolute right-0 top-0 z-10 max-w-full">
        <ChartFloatingToolbar
          canZoomIn={canZoom && hasObservations && zoomPercent < maximumZoom}
          canZoomOut={canZoom && hasObservations && zoomPercent > 100}
          isFullscreen={isFullscreen}
          onCenterView={centerView}
          onShare={() => void sharePage()}
          onToggleFullscreen={() => void toggleFullscreen()}
          onZoomIn={() =>
            setZoomPercent((value) => Math.min(maximumZoom, value + zoomStep))
          }
          onZoomOut={() =>
            setZoomPercent((value) => Math.max(100, value - zoomStep))
          }
          zoomPercent={zoomPercent}
        />
      </div>

      <CardHeader className="px-0 pb-5 pt-20">
        <CardTitle className="text-xl" id={titleId}>
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      {headerExtra ? <div className="mb-4">{headerExtra}</div> : null}

      <CardContent className="min-h-0 flex-1 px-0 pb-0">
        {!hasSelection ? (
          <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            {emptySelectionMessage}
          </div>
        ) : !hasObservations ? (
          <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            {emptyObservationsMessage}
          </div>
        ) : (
          <>
            <div
              aria-label="Grafico scorribile orizzontalmente e verticalmente; usa i controlli zoom per ingrandire"
              className={cn(
                'w-full overflow-auto overscroll-contain rounded-lg focus-visible:outline-2 focus-visible:outline-ring min-h-72',
                isFullscreen ? 'h-[70vh]' : 'h-[min(62vh,36rem)]',
                viewportClassName,
              )}
              ref={viewportRef}
              role="region"
              tabIndex={0}
            >
              {children(chartSize)}
            </div>
            {footer}
          </>
        )}
      </CardContent>
    </div>
  )
}
