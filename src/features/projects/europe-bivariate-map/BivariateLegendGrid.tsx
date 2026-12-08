import { ArrowRight, ArrowUp, X } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { binLabels, getCellIndex } from './data'
import type { BinIndex, BivariateThresholds } from './types'

type BivariateLegendGridProps = {
  palette: readonly string[]
  cellCounts: number[]
  activeCell: number | null
  onToggleCell: (cellIndex: number | null) => void
  thresholds: BivariateThresholds | null
}

const compactEuroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
  maximumFractionDigits: 1,
})

const yBinsTopToBottom: readonly BinIndex[] = [2, 1, 0]
const xBinsLeftToRight: readonly BinIndex[] = [0, 1, 2]

export function BivariateLegendGrid({
  palette,
  cellCounts,
  activeCell,
  onToggleCell,
  thresholds,
}: BivariateLegendGridProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Clicca una cella per filtrare la mappa
        </span>
        {activeCell !== null ? (
          <Button
            onClick={() => onToggleCell(null)}
            size="xs"
            type="button"
            variant="ghost"
          >
            <X aria-hidden="true" />
            Mostra tutte
          </Button>
        ) : null}
      </div>

      <div className="flex items-stretch justify-center gap-3">
        <div className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground">
          <ArrowUp aria-hidden="true" className="size-3.5" />
          <span className="[writing-mode:vertical-rl] rotate-180">
            Retribuzione / dip.
          </span>
        </div>

        <div className="space-y-2">
          <div
            aria-label="Legenda bivariata 3 per 3"
            className="grid grid-cols-3 gap-1.5"
            role="group"
          >
            {yBinsTopToBottom.map((yBin) =>
              xBinsLeftToRight.map((xBin) => {
                const cellIndex = getCellIndex(xBin, yBin)
                const isActive = activeCell === cellIndex
                const isDimmed = activeCell !== null && !isActive
                const count = cellCounts[cellIndex] ?? 0
                const label = `Reddito ${binLabels[xBin]}, Retribuzione ${binLabels[yBin]}: ${count} macroregioni`

                return (
                  <button
                    aria-label={label}
                    aria-pressed={isActive}
                    className={cn(
                      'flex size-14 flex-col items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      isActive
                        ? 'scale-105 border-foreground shadow-md ring-2 ring-foreground/60'
                        : 'border-black/15 hover:scale-105 dark:border-white/15',
                      isDimmed ? 'opacity-35' : 'opacity-100',
                    )}
                    key={cellIndex}
                    onClick={() =>
                      onToggleCell(isActive ? null : cellIndex)
                    }
                    style={{
                      backgroundColor: palette[cellIndex],
                      color: cellIndex === 0 ? '#0f172a' : '#ffffff',
                      textShadow:
                        cellIndex === 0
                          ? 'none'
                          : '0 1px 2px rgba(0,0,0,0.45)',
                    }}
                    title={label}
                    type="button"
                  >
                    <span>{count}</span>
                  </button>
                )
              }),
            )}
          </div>

          <div className="flex items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground">
            <span>Reddito disponibile / abitante</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </div>
        </div>
      </div>

      {thresholds ? (
        <div className="grid grid-cols-1 gap-1.5 rounded-xl bg-muted/40 p-3 text-[11px] text-muted-foreground">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-foreground">Soglie Reddito:</span>
            <span className="tabular-nums">
              {compactEuroFormat.format(thresholds.xCutoffs[0])} ·{' '}
              {compactEuroFormat.format(thresholds.xCutoffs[1])}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-foreground">
              Soglie Retribuzione:
            </span>
            <span className="tabular-nums">
              {compactEuroFormat.format(thresholds.yCutoffs[0])} ·{' '}
              {compactEuroFormat.format(thresholds.yCutoffs[1])}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  )
}
