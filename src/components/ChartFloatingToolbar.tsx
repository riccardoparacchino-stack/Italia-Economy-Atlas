import {
  CornersIn,
  CornersOut,
  Crosshair,
  Minus,
  Plus,
  ShareNetwork,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'

export type ChartFloatingToolbarProps = {
  zoomPercent: number
  canZoomIn: boolean
  canZoomOut: boolean
  isFullscreen: boolean
  onZoomIn: () => void
  onZoomOut: () => void
  onCenterView: () => void
  onToggleFullscreen: () => void
  onShare: () => void
}

export function ChartFloatingToolbar({
  zoomPercent,
  canZoomIn,
  canZoomOut,
  isFullscreen,
  onZoomIn,
  onZoomOut,
  onCenterView,
  onToggleFullscreen,
  onShare,
}: ChartFloatingToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2 rounded-xl border border-border bg-card/95 p-2 shadow-lg backdrop-blur">
      <div
        aria-label={`Zoom ${zoomPercent}%`}
        className="flex h-9 items-center gap-1 rounded-lg bg-muted px-2"
      >
        <span className="min-w-20 text-center text-xs tabular-nums text-muted-foreground">
          Zoom ({zoomPercent}%)
        </span>
        <Button
          aria-label="Riduci zoom"
          disabled={!canZoomOut}
          onClick={onZoomOut}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Minus aria-hidden="true" />
        </Button>
        <Button
          aria-label="Aumenta zoom"
          disabled={!canZoomIn}
          onClick={onZoomIn}
          size="icon-sm"
          type="button"
          variant="ghost"
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
      <Button
        aria-label="Centra vista e ripristina il periodo selezionato"
        onClick={onCenterView}
        size="icon-lg"
        type="button"
        variant="ghost"
      >
        <Crosshair aria-hidden="true" />
      </Button>
      <Button
        aria-label={isFullscreen ? 'Esci da schermo intero' : 'Schermo intero'}
        onClick={onToggleFullscreen}
        size="icon-lg"
        type="button"
        variant="ghost"
      >
        {isFullscreen ? (
          <CornersIn aria-hidden="true" />
        ) : (
          <CornersOut aria-hidden="true" />
        )}
      </Button>
      <Button onClick={onShare} size="lg" type="button">
        <ShareNetwork aria-hidden="true" />
        Copia link
      </Button>
    </div>
  )
}
