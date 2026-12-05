import { useEffect, useState } from 'react'
import {
  ChartLineUp,
  CircleNotch,
  FolderSimple,
} from '@phosphor-icons/react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'

type WorkspacePageId = 'dashboard' | 'projects'

const pages: Array<{
  id: WorkspacePageId
  label: string
  href: string
  icon: typeof ChartLineUp
}> = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '#/dashboard',
    icon: ChartLineUp,
  },
  {
    id: 'projects',
    label: 'Projects',
    href: '#/projects',
    icon: FolderSimple,
  },
]

function getCurrentPage(): WorkspacePageId {
  return window.location.hash === '#/projects'
    ? 'projects'
    : 'dashboard'
}

export function WorkspacePage() {
  const [currentPage, setCurrentPage] = useState<WorkspacePageId>(getCurrentPage)

  useEffect(() => {
    document.documentElement.classList.add('dark')
    const syncPage = () => setCurrentPage(getCurrentPage())
    window.addEventListener('hashchange', syncPage)
    return () => {
      window.removeEventListener('hashchange', syncPage)
      document.documentElement.classList.remove('dark')
    }
  }, [])

  return (
    <div className="min-h-svh bg-background p-2 md:p-4">
      <SidebarProvider
        defaultOpen
        style={{
          '--sidebar-width': 'clamp(16rem, 19.5vw, 31rem)',
        } as React.CSSProperties}
        className="h-[calc(100svh-2rem)] min-h-0 overflow-hidden rounded-3xl border border-border bg-background"
      >
        <Sidebar variant="inset" collapsible="icon" className="border-0">
          <SidebarHeader className="px-5 pt-5 pb-3">
            <div className="flex h-12 items-center gap-3 px-2 text-sidebar-foreground">
              <CircleNotch aria-hidden="true" className="size-7 shrink-0" />
              <span className="truncate text-lg font-bold tracking-tight">
                Italia Economy Atlas
              </span>
            </div>
          </SidebarHeader>
          <SidebarContent className="px-3">
            <SidebarGroup className="p-0">
              <SidebarGroupContent>
                <SidebarMenu className="gap-1">
                  {pages.map(({ id, label, href, icon: Icon }) => (
                    <SidebarMenuItem key={id}>
                      <SidebarMenuButton
                        render={<a href={href} />}
                        isActive={currentPage === id}
                        aria-current={currentPage === id ? 'page' : undefined}
                        className="h-12 px-3 text-base font-semibold data-active:bg-sidebar-foreground data-active:text-sidebar"
                      >
                        <Icon aria-hidden="true" weight="regular" />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup className="mt-auto p-0 pb-4">
              <SidebarGroupLabel className="h-10 px-3 text-sm text-sidebar-foreground/65">
                Documents
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu aria-label="Documents" />
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset className="m-2 ml-0 overflow-hidden rounded-2xl border border-border bg-background shadow-none md:m-2 md:ml-0">
          <header className="flex h-16 shrink-0 items-center border-b border-border px-5">
            <SidebarTrigger aria-label="Mostra o nascondi la barra laterale" />
          </header>
          <main
            aria-label={currentPage === 'dashboard' ? 'Dashboard' : 'Projects'}
            className="min-h-0 flex-1"
          />
        </SidebarInset>
      </SidebarProvider>
    </div>
  )
}
