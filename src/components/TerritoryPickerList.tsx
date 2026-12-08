import { useId } from 'react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

export type TerritoryPickerMetric = {
  label: string
  value: string
  srOnlyNote?: string
}

export type TerritoryPickerItem = {
  id: string
  name: string
  subtitle?: string
  metrics: TerritoryPickerMetric[]
}

export type TerritoryPickerListProps = {
  title: string
  subtitle: string
  ariaLabel: string
  items: TerritoryPickerItem[]
  selectedId: string | null
  onSelect: (id: string) => void
  emptyMessage: string
  idPrefix?: string
}

export function TerritoryPickerList({
  title,
  subtitle,
  ariaLabel,
  items,
  selectedId,
  onSelect,
  emptyMessage,
  idPrefix = 'territory',
}: TerritoryPickerListProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="flex min-h-0 min-w-0 flex-1 flex-col"
    >
      <header className="pb-3">
        <h2 className="font-heading text-base font-medium" id={titleId}>
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </header>
      <div className="min-h-0 min-w-0 flex-1">
        {items.length ? (
          <RadioGroup
            aria-label={ariaLabel}
            className="min-h-0 min-w-0 flex-1 grid-rows-[minmax(0,1fr)]"
            onValueChange={(value) => {
              if (value) onSelect(value)
            }}
            value={selectedId ?? ''}
          >
            <ScrollArea className="h-[min(34rem,55vh)] w-full min-w-0 max-w-full pr-3 lg:h-auto lg:min-h-0 lg:flex-1">
              <div className="w-full min-w-0 space-y-3 overflow-hidden pb-1 pr-1">
                {items.map((item) => {
                  const selected = item.id === selectedId
                  const inputId = `${idPrefix}-${item.id}`
                  return (
                    <div
                      className={cn(
                        'w-full min-w-0 max-w-full rounded-xl border transition-colors',
                        selected
                          ? 'border-primary/50 bg-muted/50'
                          : 'border-border bg-card hover:bg-muted/30',
                      )}
                      key={item.id}
                    >
                      <label
                        className="flex w-full min-w-0 cursor-pointer items-start justify-between gap-3 p-4"
                        htmlFor={inputId}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="flex min-w-0 items-baseline justify-between gap-2">
                            <span className="truncate font-medium">
                              {item.name}
                            </span>
                            {item.subtitle ? (
                              <span className="shrink-0 text-xs text-muted-foreground">
                                {item.subtitle}
                              </span>
                            ) : null}
                          </span>
                          <span
                            className={cn(
                              'mt-3 grid min-w-0 gap-2 sm:gap-3',
                              item.metrics.length > 1
                                ? 'grid-cols-2'
                                : 'grid-cols-1',
                            )}
                          >
                            {item.metrics.map((metric) => (
                              <span
                                className="min-w-0 overflow-hidden"
                                key={metric.label}
                              >
                                <span className="block break-words text-xs text-muted-foreground">
                                  {metric.label}
                                </span>
                                <span className="mt-1 block whitespace-nowrap text-sm font-semibold tabular-nums">
                                  {metric.value}
                                </span>
                                {metric.srOnlyNote ? (
                                  <span className="sr-only">
                                    {metric.srOnlyNote}
                                  </span>
                                ) : null}
                              </span>
                            ))}
                          </span>
                        </span>
                        <RadioGroupItem
                          aria-label={`Seleziona ${item.name}`}
                          id={inputId}
                          value={item.id}
                        />
                      </label>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </RadioGroup>
        ) : (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        )}
      </div>
    </section>
  )
}
