import { useState } from 'react'
import { Info } from '@phosphor-icons/react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from '@/components/ui/command'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card'
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from '@/components/ui/menubar'
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import type { DemoItem } from '../ComponentDemoCard'

function AlertDialogDemo() {
  const [status, setStatus] = useState('In attesa di azione')
  return (
    <div className="space-y-2">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" />}>
          Ripristina filtri
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confermi il ripristino?</AlertDialogTitle>
            <AlertDialogDescription>
              Tutti i filtri e l’intervallo anni selezionati torneranno ai
              valori predefiniti.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setStatus('Annullato')}>
              Annulla
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => setStatus('Filtri ripristinati')}>
              Conferma
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-xs text-muted-foreground">Esito: {status}</p>
    </div>
  )
}

function DropdownMenuDemo() {
  const [showZero, setShowZero] = useState(false)
  const [scale, setScale] = useState('nuts2')
  return (
    <div className="space-y-2">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          Opzioni dataset
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Visualizzazione</DropdownMenuLabel>
            <DropdownMenuCheckboxItem
              checked={showZero}
              onCheckedChange={setShowZero}
            >
              Includi anni parziali
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Scala</DropdownMenuLabel>
            <DropdownMenuRadioGroup onValueChange={setScale} value={scale}>
              <DropdownMenuRadioItem value="nuts1">NUTS 1</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="nuts2">NUTS 2</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setScale('nuts2')}>
            Reset scala
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-xs text-muted-foreground">
        Scala: {scale} · Parziali: {showZero ? 'sì' : 'no'}
      </p>
    </div>
  )
}

function ContextMenuDemo() {
  const [pinned, setPinned] = useState(false)
  const [lastAction, setLastAction] = useState('Fai clic destro qui sopra')
  return (
    <div className="space-y-2">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-4 text-center text-sm text-muted-foreground">
          Area ContextMenu (tasto destro)
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          <ContextMenuItem onClick={() => setLastAction('Copiato codice NUTS')}>
            Copia codice NUTS
          </ContextMenuItem>
          <ContextMenuCheckboxItem
            checked={pinned}
            onCheckedChange={(checked) => {
              setPinned(Boolean(checked))
              setLastAction(checked ? 'Fissato' : 'Rimosso dai fissati')
            }}
          >
            Fissa in elenco
          </ContextMenuCheckboxItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={() => setLastAction('Esportato CSV')}>
            Esporta CSV
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <p className="text-xs text-muted-foreground">{lastAction}</p>
    </div>
  )
}

function MenubarDemo() {
  const [action, setAction] = useState('Nessun comando eseguito')
  return (
    <div className="space-y-2">
      <Menubar>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onClick={() => setAction('Nuovo confronto')}>
              Nuovo confronto <MenubarShortcut>⌘N</MenubarShortcut>
            </MenubarItem>
            <MenubarSeparator />
            <MenubarItem onClick={() => setAction('Esporta JSON')}>
              Esporta JSON
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Vista</MenubarTrigger>
          <MenubarContent>
            <MenubarItem onClick={() => setAction('Centra grafico')}>
              Centra grafico
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <p className="text-xs text-muted-foreground">{action}</p>
    </div>
  )
}

function CommandDemo() {
  const [openDialog, setOpenDialog] = useState(false)
  const [selected, setSelected] = useState('Nessuna')
  return (
    <div className="space-y-3">
      <Command className="rounded-xl border border-border">
        <CommandInput placeholder="Cerca azione o vista..." />
        <CommandList>
          <CommandEmpty>Nessun risultato.</CommandEmpty>
          <CommandGroup heading="Navigazione">
            <CommandItem onSelect={() => setSelected('Dashboard')}>
              Dashboard UE-27 <CommandShortcut>G D</CommandShortcut>
            </CommandItem>
            <CommandItem onSelect={() => setSelected('Projects')}>
              Elenco Projects <CommandShortcut>G P</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Ultima scelta: {selected}
        </span>
        <Button onClick={() => setOpenDialog(true)} size="xs" variant="outline">
          Apri CommandDialog
        </Button>
      </div>
      <CommandDialog onOpenChange={setOpenDialog} open={openDialog}>
        <CommandInput placeholder="Esegui comando rapido..." />
        <CommandList>
          <CommandEmpty>Nessun comando trovato.</CommandEmpty>
          <CommandGroup heading="Azioni">
            <CommandItem
              onSelect={() => {
                setSelected('CommandDialog · Esporta')
                setOpenDialog(false)
              }}
            >
              Esporta serie corrente
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  )
}

export const overlayMenuDemos: DemoItem[] = [
  {
    id: 'dialog',
    name: 'Dialog',
    category: 'overlay',
    sourcePath: 'ui/dialog.tsx',
    description: 'Finestra modale accessibile con header e azioni.',
    render: () => (
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          Apri Dialog
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nota metodologica Eurostat</DialogTitle>
            <DialogDescription>
              I dataset mantengono unità e frequenze native senza aggregazioni
              implicite tra livelli territoriali.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Chiudi
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    ),
  },
  {
    id: 'alert-dialog',
    name: 'AlertDialog',
    category: 'overlay',
    sourcePath: 'ui/alert-dialog.tsx',
    description: 'Modale di conferma per azioni critiche.',
    render: () => <AlertDialogDemo />,
  },
  {
    id: 'sheet',
    name: 'Sheet',
    category: 'overlay',
    sourcePath: 'ui/sheet.tsx',
    description: 'Pannello laterale scorrevole.',
    render: () => (
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>
          Apri Sheet laterale
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Metadati dataset</SheetTitle>
            <SheetDescription>
              Dettaglio selezioni API, unità e copertura territoriale.
            </SheetDescription>
          </SheetHeader>
          <div className="px-4 text-sm text-muted-foreground">
            Contenuto del pannello laterale.
          </div>
          <SheetFooter>
            <SheetClose render={<Button variant="outline" />}>
              Chiudi
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    ),
  },
  {
    id: 'drawer',
    name: 'Drawer',
    category: 'overlay',
    sourcePath: 'ui/drawer.tsx',
    description: 'Cassetto inferiore con supporto swipe Base UI.',
    render: () => (
      <Drawer showSwipeHandle>
        <DrawerTrigger render={<Button variant="outline" />}>
          Apri Drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Dettaglio indicatore</DrawerTitle>
            <DrawerDescription>
              Trascina verso il basso o usa il pulsante per chiudere.
            </DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button variant="outline" />}>
              Chiudi
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    ),
  },
  {
    id: 'popover',
    name: 'Popover',
    category: 'overlay',
    sourcePath: 'ui/popover.tsx',
    description: 'Pannello contestuale ancorato al trigger.',
    render: () => (
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          Info copertura
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Copertura NUTS 2024</PopoverTitle>
            <PopoverDescription>
              92 macroregioni NUTS 1 · 256 regioni NUTS 2.
            </PopoverDescription>
          </PopoverHeader>
        </PopoverContent>
      </Popover>
    ),
  },
  {
    id: 'hover-card',
    name: 'HoverCard',
    category: 'overlay',
    sourcePath: 'ui/hover-card.tsx',
    description: 'Scheda informativa visibile al passaggio o focus.',
    render: () => (
      <HoverCard>
        <HoverCardTrigger
          render={<Button size="sm" variant="secondary" />}
        >
          Passa su ITH1 · Bolzano
        </HoverCardTrigger>
        <HoverCardContent>
          <p className="font-medium">Provincia Autonoma di Bolzano/Bozen</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Mantenuta separata da Trento (ITH2) nelle elaborazioni Eurostat e
            ISTAT.
          </p>
        </HoverCardContent>
      </HoverCard>
    ),
  },
  {
    id: 'tooltip',
    name: 'Tooltip',
    category: 'overlay',
    sourcePath: 'ui/tooltip.tsx',
    description: 'Suggerimento accessibile al passaggio e focus.',
    render: () => (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button size="sm" variant="outline" />}>
            <Info aria-hidden="true" />
            Passa o focalizza
          </TooltipTrigger>
          <TooltipContent>
            Osservazioni annuali non interpolate
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    ),
  },
  {
    id: 'dropdown-menu',
    name: 'DropdownMenu',
    category: 'overlay',
    sourcePath: 'ui/dropdown-menu.tsx',
    description: 'Menu a discesa con checkbox, radio e azioni.',
    render: () => <DropdownMenuDemo />,
  },
  {
    id: 'context-menu',
    name: 'ContextMenu',
    category: 'overlay',
    sourcePath: 'ui/context-menu.tsx',
    description: 'Menu contestuale su clic destro.',
    render: () => <ContextMenuDemo />,
  },
  {
    id: 'menubar',
    name: 'Menubar',
    category: 'overlay',
    sourcePath: 'ui/menubar.tsx',
    description: 'Barra menu stile applicativo con scorciatoie.',
    render: () => <MenubarDemo />,
  },
  {
    id: 'command',
    name: 'Command',
    category: 'overlay',
    sourcePath: 'ui/command.tsx',
    description: 'Command palette inline e in dialogo.',
    render: () => <CommandDemo />,
  },
]
