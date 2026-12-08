import { useMemo, useState } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ComponentDemoCard,
  type DemoCategory,
  type DemoItem,
} from './ComponentDemoCard'
import { atlasSharedDemos } from './sections/AtlasSharedShowcase'
import { feedbackDataDemos } from './sections/FeedbackDataShowcase'
import { formInputDemos } from './sections/FormInputsShowcase'
import { layoutNavigationDemos } from './sections/LayoutNavigationShowcase'
import { messagingDemos } from './sections/MessagingShowcase'
import { overlayMenuDemos } from './sections/OverlayMenuShowcase'

const allDemos: DemoItem[] = [
  ...formInputDemos,
  ...layoutNavigationDemos,
  ...overlayMenuDemos,
  ...feedbackDataDemos,
  ...messagingDemos,
  ...atlasSharedDemos,
]

const categoryLabels: Array<{ id: 'all' | DemoCategory; label: string }> = [
  { id: 'all', label: 'Tutti' },
  { id: 'form', label: 'Form e input' },
  { id: 'layout', label: 'Layout e navigazione' },
  { id: 'overlay', label: 'Overlay e menu' },
  { id: 'feedback', label: 'Feedback e dati' },
  { id: 'messaging', label: 'Messaggistica' },
  { id: 'atlas', label: 'Composizioni Atlas' },
]

export function UiComponentsPage() {
  const [category, setCategory] = useState<'all' | DemoCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const visibleDemos = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase('it')
    return allDemos.filter((demo) => {
      if (category !== 'all' && demo.category !== category) return false
      if (!query) return true
      return (
        demo.name.toLocaleLowerCase('it').includes(query) ||
        demo.sourcePath.toLocaleLowerCase('it').includes(query) ||
        demo.description.toLocaleLowerCase('it').includes(query)
      )
    })
  }, [category, searchQuery])

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-6 p-4 md:p-6 lg:p-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-muted-foreground">
            Documents · Design System
          </p>
          <Badge variant="secondary">
            {visibleDemos.length} / {allDemos.length} componenti
          </Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">
          Componenti UI interattivi
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground">
          Raccolta completa dei {allDemos.length} componenti presenti in{' '}
          <code>src/components/ui/</code> e <code>src/components/</code>, con
          esempi interattivi verificabili sia in tema chiaro che in tema scuro.
        </p>
      </header>

      <section
        aria-label="Filtri catalogo componenti"
        className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-wrap gap-2">
          {categoryLabels.map(({ id, label }) => {
            const count =
              id === 'all'
                ? allDemos.length
                : allDemos.filter((item) => item.category === id).length
            return (
              <Button
                key={id}
                onClick={() => setCategory(id)}
                size="sm"
                type="button"
                variant={category === id ? 'default' : 'outline'}
              >
                {label} ({count})
              </Button>
            )
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            aria-label="Cerca componente"
            autoComplete="off"
            className="pl-9"
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Cerca componente (es. Dialog, Chart)..."
            type="search"
            value={searchQuery}
          />
        </div>
      </section>

      {visibleDemos.length ? (
        <section
          aria-label="Catalogo esempi interattivi"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {visibleDemos.map((item) => (
            <ComponentDemoCard item={item} key={item.id} />
          ))}
        </section>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          Nessun componente corrisponde alla ricerca "{searchQuery}".
        </div>
      )}
    </div>
  )
}
