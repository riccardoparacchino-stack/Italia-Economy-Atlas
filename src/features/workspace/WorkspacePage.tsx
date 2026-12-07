import { lazy, Suspense, useEffect, useState } from 'react'
import {
  ChartLineUp,
  CircleNotch,
  FolderSimple,
} from '@phosphor-icons/react'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { GdpComparisonProjectPage } from '@/features/projects/GdpComparisonProjectPage'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { Toaster } from '@/components/ui/sonner'

const EuropeIncomeCompensationProjectPage = lazy(() =>
  import('@/features/projects/europe-income-compensation/EuropeIncomeCompensationProjectPage').then(
    (module) => ({ default: module.EuropeIncomeCompensationProjectPage }),
  ),
)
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

type WorkspacePageId =
  | 'dashboard'
  | 'projects'
  | 'gdp-comparison'
  | 'europe-income-compensation'
type NavigationPageId = 'dashboard' | 'projects'

const pages: Array<{
  id: NavigationPageId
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
  if (window.location.hash === '#/projects') return 'projects'
  if (window.location.hash === '#/projects/gdp-comparison') {
    return 'gdp-comparison'
  }
  if (window.location.hash === '#/projects/europe-income-compensation') {
    return 'europe-income-compensation'
  }
  return 'dashboard'
}

function isNavigationPageActive(
  currentPage: WorkspacePageId,
  navigationPage: NavigationPageId,
) {
  return (
    currentPage === navigationPage ||
    (navigationPage === 'projects' &&
      (currentPage === 'gdp-comparison' ||
        currentPage === 'europe-income-compensation'))
  )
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
    <SidebarProvider
      style={{
        '--sidebar-width': 'calc(var(--spacing) * 72)',
        '--header-height': 'calc(var(--spacing) * 12)',
      } as React.CSSProperties}
    >
      <Sidebar variant="inset" collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                className="data-[slot=sidebar-menu-button]:p-1.5!"
                render={<a href="#/dashboard" />}
              >
                <CircleNotch aria-hidden="true" className="size-5!" />
                <span className="text-base font-semibold">
                  Italia Economy Atlas
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {pages.map(({ id, label, href, icon: Icon }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      render={<a href={href} />}
                      isActive={isNavigationPageActive(currentPage, id)}
                      aria-current={
                        isNavigationPageActive(currentPage, id)
                          ? 'page'
                          : undefined
                      }
                      className="data-active:bg-sidebar-foreground data-active:text-sidebar"
                    >
                      <Icon aria-hidden="true" weight="regular" />
                      <span>{label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup className="mt-auto">
            <SidebarGroupLabel>Documents</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu aria-label="Documents" />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-(--header-height) shrink-0 items-center border-b border-border">
          <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
            <SidebarTrigger
              aria-label="Mostra o nascondi la barra laterale"
              className="-ml-1"
            />
          </div>
        </header>
        <main
          aria-label={
            currentPage === 'dashboard'
              ? 'Dashboard'
              : currentPage === 'projects'
                ? 'Projects'
                  : currentPage === 'gdp-comparison'
                    ? 'GDP comparison project'
                    : 'European income and compensation project'
          }
          className="flex min-h-0 flex-1 flex-col"
        >
          {currentPage === 'dashboard' ? <DashboardPage /> : null}
          {currentPage === 'projects' ? <ProjectsPage /> : null}
          {currentPage === 'gdp-comparison' ? (
            <GdpComparisonProjectPage />
          ) : null}
          {currentPage === 'europe-income-compensation' ? (
            <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Caricamento progetto…</div>}>
              <EuropeIncomeCompensationProjectPage />
            </Suspense>
          ) : null}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
