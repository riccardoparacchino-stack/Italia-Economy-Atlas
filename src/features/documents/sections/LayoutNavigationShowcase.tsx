import { useState } from 'react'
import { CaretDown } from '@phosphor-icons/react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { DirectionProvider, useDirection } from '@/components/ui/direction'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from '@/components/ui/sidebar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { DemoItem } from '../ComponentDemoCard'

function AccordionDemo() {
  return (
    <Accordion className="w-full">
      <AccordionItem value="item-1">
        <AccordionTrigger>Copertura Eurostat NUTS 2</AccordionTrigger>
        <AccordionContent>
          Include 256 regioni dell’Unione europea con Bolzano e Trento distinte.
        </AccordionContent>
      </AccordionItem>
      <AccordionItem value="item-2">
        <AccordionTrigger>Gestione valori mancanti</AccordionTrigger>
        <AccordionContent>
          Le celle assenti restano vuote e non vengono mai convertite in zero.
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function CardDemo() {
  const [pinned, setPinned] = useState(false)
  return (
    <Card size="sm">
      <CardHeader>
        <CardAction>
          <Button
            onClick={() => setPinned((p) => !p)}
            size="xs"
            variant={pinned ? 'default' : 'outline'}
          >
            {pinned ? 'Fissata' : 'Fissa'}
          </Button>
        </CardAction>
        <CardTitle>Scheda di esempio</CardTitle>
        <CardDescription>Contenitore con header, corpo e footer.</CardDescription>
      </CardHeader>
      <CardContent className="text-xs text-muted-foreground">
        Stato scheda: {pinned ? 'in evidenza' : 'standard'}.
      </CardContent>
      <CardFooter className="border-t pt-3 text-xs text-muted-foreground">
        Fonte: Eurostat 2025
      </CardFooter>
    </Card>
  )
}

function TabsDemo() {
  const [tab, setTab] = useState('annual')
  return (
    <Tabs onValueChange={(v) => v && setTab(v)} value={tab}>
      <TabsList>
        <TabsTrigger value="annual">Annuale</TabsTrigger>
        <TabsTrigger value="quarterly">Trimestrale</TabsTrigger>
        <TabsTrigger value="notes">Note</TabsTrigger>
      </TabsList>
      <TabsContent className="pt-2 text-sm text-muted-foreground" value="annual">
        Serie storica annuale 2000–2025.
      </TabsContent>
      <TabsContent className="pt-2 text-sm text-muted-foreground" value="quarterly">
        Serie trimestrale HPI 2005-Q1–2026-Q2.
      </TabsContent>
      <TabsContent className="pt-2 text-sm text-muted-foreground" value="notes">
        Dati statici normalizzati in JSON.
      </TabsContent>
    </Tabs>
  )
}

function CollapsibleDemo() {
  const [open, setOpen] = useState(false)
  return (
    <Collapsible className="space-y-2" onOpenChange={setOpen} open={open}>
      <div className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm">
        <span>Dettagli tecnici della serie</span>
        <CollapsibleTrigger
          render={
            <Button size="icon-xs" variant="ghost">
              <CaretDown
                aria-hidden="true"
                className={open ? 'rotate-180 transition-transform' : 'transition-transform'}
              />
              <span className="sr-only">Espandi dettagli</span>
            </Button>
          }
        />
      </div>
      <CollapsibleContent className="rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground">
        Identificatore: `nama_10r_2hhinc`, unità `EUR_HAB`, classificazione NUTS 2024.
      </CollapsibleContent>
    </Collapsible>
  )
}

function AspectRatioDemo() {
  const [wide, setWide] = useState(true)
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Rapporto corrente: {wide ? '16:9' : '4:3'}
        </span>
        <Button onClick={() => setWide((w) => !w)} size="xs" variant="outline">
          Cambia proporzione
        </Button>
      </div>
      <AspectRatio
        className="flex items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 text-xs text-muted-foreground"
        ratio={wide ? 16 / 9 : 4 / 3}
      >
        Box {wide ? '16 / 9' : '4 / 3'}
      </AspectRatio>
    </div>
  )
}

function ScrollAreaDemo() {
  return (
    <ScrollArea className="h-36 w-full rounded-xl border border-border p-3">
      <div className="space-y-2 text-xs">
        {Array.from({ length: 12 }, (_, idx) => (
          <div
            className="rounded-lg bg-muted/40 px-2.5 py-1.5"
            key={idx}
          >
            Riga territoriale #{idx + 1} · Osservazione Eurostat
          </div>
        ))}
      </div>
      <ScrollBar orientation="vertical" />
    </ScrollArea>
  )
}

function ResizableDemo() {
  return (
    <ResizablePanelGroup
      className="min-h-32 rounded-xl border border-border"
      orientation="horizontal"
    >
      <ResizablePanel defaultSize={45} minSize={25}>
        <div className="flex h-full items-center justify-center p-3 text-xs text-muted-foreground">
          Pannello filtri
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={55} minSize={25}>
        <div className="flex h-full items-center justify-center p-3 text-xs text-muted-foreground">
          Pannello grafico (trascina il separatore)
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

function PaginationDemo() {
  const [page, setPage] = useState(2)
  return (
    <div className="space-y-2">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#/documents/ui-components"
              onClick={(e) => {
                e.preventDefault()
                setPage((p) => Math.max(1, p - 1))
              }}
            />
          </PaginationItem>
          {[1, 2, 3].map((p) => (
            <PaginationItem key={p}>
              <PaginationLink
                href="#/documents/ui-components"
                isActive={page === p}
                onClick={(e) => {
                  e.preventDefault()
                  setPage(p)
                }}
              >
                {p}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext
              href="#/documents/ui-components"
              onClick={(e) => {
                e.preventDefault()
                setPage((p) => Math.min(3, p + 1))
              }}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <p className="text-center text-xs text-muted-foreground">
        Pagina attiva: {page}
      </p>
    </div>
  )
}

function NavigationMenuDemo() {
  const [lastChoice, setLastChoice] = useState('Dashboard')
  return (
    <div className="space-y-2">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Dataset</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="grid w-56 gap-1 p-1">
                <NavigationMenuLink
                  href="#/documents/ui-components"
                  onClick={(e) => {
                    e.preventDefault()
                    setLastChoice('PIL pro capite')
                  }}
                >
                  PIL pro capite
                </NavigationMenuLink>
                <NavigationMenuLink
                  href="#/documents/ui-components"
                  onClick={(e) => {
                    e.preventDefault()
                    setLastChoice('Lavoro NUTS 2')
                  }}
                >
                  Lavoro NUTS 2
                </NavigationMenuLink>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink
              href="#/documents/ui-components"
              onClick={(e) => {
                e.preventDefault()
                setLastChoice('Metodologia')
              }}
            >
              Metodologia
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <p className="text-xs text-muted-foreground">
        Voce cliccata: {lastChoice}
      </p>
    </div>
  )
}

function SidebarDemo() {
  const [active, setActive] = useState('dashboard')
  return (
    <div className="h-48 overflow-hidden rounded-xl border border-border">
      <SidebarProvider className="min-h-0 h-full">
        <Sidebar className="w-full" collapsible="none">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Anteprima Sidebar</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {[
                    { id: 'dashboard', label: 'Dashboard', count: '2' },
                    { id: 'projects', label: 'Projects', count: '3' },
                    { id: 'docs', label: 'Documents', count: '63' },
                  ].map((entry) => (
                    <SidebarMenuItem key={entry.id}>
                      <SidebarMenuButton
                        isActive={active === entry.id}
                        onClick={() => setActive(entry.id)}
                      >
                        <span>{entry.label}</span>
                      </SidebarMenuButton>
                      <SidebarMenuBadge>{entry.count}</SidebarMenuBadge>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    </div>
  )
}

function DirectionStatus() {
  const dir = useDirection()
  return (
    <div
      className="rounded-xl border border-border bg-muted/40 p-3 text-sm"
      dir={dir}
    >
      Direzione attiva: <strong>{dir.toUpperCase()}</strong> · Testo di prova
      allineato secondo contesto.
    </div>
  )
}

function DirectionDemo() {
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr')
  return (
    <div className="space-y-2">
      <Button
        onClick={() => setDir((d) => (d === 'ltr' ? 'rtl' : 'ltr'))}
        size="sm"
        variant="outline"
      >
        Inverti direzione ({dir.toUpperCase()})
      </Button>
      <DirectionProvider direction={dir}>
        <DirectionStatus />
      </DirectionProvider>
    </div>
  )
}

export const layoutNavigationDemos: DemoItem[] = [
  {
    id: 'accordion',
    name: 'Accordion',
    category: 'layout',
    sourcePath: 'ui/accordion.tsx',
    description: 'Sezioni espandibili con singolo o multiplo pannello.',
    render: () => <AccordionDemo />,
  },
  {
    id: 'card',
    name: 'Card',
    category: 'layout',
    sourcePath: 'ui/card.tsx',
    description: 'Superficie strutturata con header, action, contenuto e footer.',
    render: () => <CardDemo />,
  },
  {
    id: 'tabs',
    name: 'Tabs',
    category: 'layout',
    sourcePath: 'ui/tabs.tsx',
    description: 'Cambio vista a schede controllato.',
    render: () => <TabsDemo />,
  },
  {
    id: 'collapsible',
    name: 'Collapsible',
    category: 'layout',
    sourcePath: 'ui/collapsible.tsx',
    description: 'Contenitore espandibile singolo.',
    render: () => <CollapsibleDemo />,
  },
  {
    id: 'separator',
    name: 'Separator',
    category: 'layout',
    sourcePath: 'ui/separator.tsx',
    description: 'Divisore semantico orizzontale e verticale.',
    render: () => (
      <div className="space-y-3 text-sm">
        <div>Sezione superiore</div>
        <Separator />
        <div className="flex h-5 items-center gap-3">
          <span>Eurostat</span>
          <Separator orientation="vertical" />
          <span>ISTAT</span>
          <Separator orientation="vertical" />
          <span>NUTS 2024</span>
        </div>
      </div>
    ),
  },
  {
    id: 'aspect-ratio',
    name: 'AspectRatio',
    category: 'layout',
    sourcePath: 'ui/aspect-ratio.tsx',
    description: 'Contenitore a rapporto proporzionale controllato.',
    render: () => <AspectRatioDemo />,
  },
  {
    id: 'scroll-area',
    name: 'ScrollArea',
    category: 'layout',
    sourcePath: 'ui/scroll-area.tsx',
    description: 'Area scorrevole con scrollbar personalizzata.',
    render: () => <ScrollAreaDemo />,
  },
  {
    id: 'resizable',
    name: 'Resizable',
    category: 'layout',
    sourcePath: 'ui/resizable.tsx',
    description: 'Pannelli ridimensionabili con maniglia interattiva.',
    render: () => <ResizableDemo />,
  },
  {
    id: 'breadcrumb',
    name: 'Breadcrumb',
    category: 'layout',
    sourcePath: 'ui/breadcrumb.tsx',
    description: 'Percorso gerarchico con ellissi e pagina attiva.',
    render: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#/dashboard">Dashboard</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Componenti UI</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
  },
  {
    id: 'pagination',
    name: 'Pagination',
    category: 'layout',
    sourcePath: 'ui/pagination.tsx',
    description: 'Navigazione a pagine interattiva.',
    render: () => <PaginationDemo />,
  },
  {
    id: 'navigation-menu',
    name: 'NavigationMenu',
    category: 'layout',
    sourcePath: 'ui/navigation-menu.tsx',
    description: 'Barra di navigazione con pannelli a tendina.',
    render: () => <NavigationMenuDemo />,
  },
  {
    id: 'sidebar',
    name: 'Sidebar',
    category: 'layout',
    sourcePath: 'ui/sidebar.tsx',
    description: 'Menu laterale con badge e stato attivo.',
    render: () => <SidebarDemo />,
  },
  {
    id: 'direction',
    name: 'Direction',
    category: 'layout',
    sourcePath: 'ui/direction.tsx',
    description: 'Provider di direzionalità LTR / RTL.',
    render: () => <DirectionDemo />,
  },
]
