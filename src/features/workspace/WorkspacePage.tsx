import { Fragment, lazy, Suspense, useEffect, useState } from 'react'
import {
  ChartLineUp,
  CircleNotch,
  FolderSimple,
  Moon,
  Stack,
  Sun,
} from '@phosphor-icons/react'
import { useTheme } from 'next-themes'
import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { GdpComparisonProjectPage } from '@/features/projects/GdpComparisonProjectPage'
import { ProjectsPage } from '@/features/projects/ProjectsPage'
import { Switch } from '@/components/ui/switch'
import { Toaster } from '@/components/ui/sonner'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

const EuropeIncomeCompensationProjectPage = lazy(() =>
  import('@/features/projects/europe-income-compensation/EuropeIncomeCompensationProjectPage').then(
    (module) => ({ default: module.EuropeIncomeCompensationProjectPage }),
  ),
)
const EuropeRegionalOpportunityProjectPage = lazy(() =>
  import('@/features/projects/europe-regional-opportunity/EuropeRegionalOpportunityProjectPage').then(
    (module) => ({ default: module.EuropeRegionalOpportunityProjectPage }),
  ),
)
const EuropeBivariateMapProjectPage = lazy(() =>
  import('@/features/projects/europe-bivariate-map/EuropeBivariateMapProjectPage').then(
    (module) => ({ default: module.EuropeBivariateMapProjectPage }),
  ),
)
const SalaryPurchasingPowerProjectPage = lazy(() =>
  import('@/features/projects/salary-purchasing-power/SalaryPurchasingPowerProjectPage').then(
    (module) => ({ default: module.SalaryPurchasingPowerProjectPage }),
  ),
)
const UiComponentsPage = lazy(() =>
  import('@/features/documents/UiComponentsPage').then((module) => ({
    default: module.UiComponentsPage,
  })),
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
  | 'europe-regional-opportunity'
  | 'europe-bivariate-map'
  | 'salary-purchasing-power'
  | 'documents-ui-components'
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

const documentPages = [
  {
    id: 'documents-ui-components' as const,
    label: 'Componenti UI',
    href: '#/documents/ui-components',
    icon: Stack,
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
  if (window.location.hash === '#/projects/europe-regional-opportunity') {
    return 'europe-regional-opportunity'
  }
  if (window.location.hash === '#/projects/europe-bivariate-map') {
    return 'europe-bivariate-map'
  }
  if (window.location.hash === '#/projects/salary-purchasing-power') {
    return 'salary-purchasing-power'
  }
  if (window.location.hash === '#/documents/ui-components') {
    return 'documents-ui-components'
  }
  return 'dashboard'
}

function isSecondLevelPage(page: WorkspacePageId) {
  return (
    page === 'gdp-comparison' ||
    page === 'europe-income-compensation' ||
    page === 'europe-regional-opportunity' ||
    page === 'europe-bivariate-map' ||
    page === 'salary-purchasing-power'
  )
}

function getBreadcrumbItems(
  page: WorkspacePageId,
): Array<{ label: string; href?: string }> {
  if (page === 'gdp-comparison') {
    return [
      { label: 'Projects', href: '#/projects' },
      { label: 'Confronto PIL pro capite' },
    ]
  }
  if (page === 'europe-income-compensation') {
    return [
      { label: 'Projects', href: '#/projects' },
      { label: 'Reddito e affitti in Europa' },
    ]
  }
  if (page === 'europe-regional-opportunity') {
    return [
      { label: 'Projects', href: '#/projects' },
      { label: 'Opportunità e lavoro nelle regioni UE' },
    ]
  }
  if (page === 'europe-bivariate-map') {
    return [
      { label: 'Projects', href: '#/projects' },
      { label: 'Mappa bivariata NUTS 1' },
    ]
  }
  if (page === 'salary-purchasing-power') {
    return [
      { label: 'Projects', href: '#/projects' },
      { label: 'Potere d’acquisto dello stipendio' },
    ]
  }
  if (page === 'documents-ui-components') {
    return [{ label: 'Documents' }, { label: 'Componenti UI' }]
  }
  return [{ label: page === 'dashboard' ? 'Dashboard' : 'Projects' }]
}

function isNavigationPageActive(
  currentPage: WorkspacePageId,
  navigationPage: NavigationPageId,
) {
  return (
    currentPage === navigationPage ||
    (navigationPage === 'projects' &&
      (currentPage === 'gdp-comparison' ||
        currentPage === 'europe-income-compensation' ||
        currentPage === 'europe-regional-opportunity' ||
        currentPage === 'europe-bivariate-map' ||
        currentPage === 'salary-purchasing-power'))
  )
}

export function WorkspacePage() {
  const { resolvedTheme, setTheme } = useTheme()
  const [currentPage, setCurrentPage] = useState<WorkspacePageId>(getCurrentPage)
  const [sidebarOpen, setSidebarOpen] = useState(
    () => !isSecondLevelPage(getCurrentPage()),
  )
  const isDark = resolvedTheme !== 'light'

  useEffect(() => {
    const syncPage = () => {
      const page = getCurrentPage()
      setCurrentPage(page)
      if (isSecondLevelPage(page)) setSidebarOpen(false)
    }
    window.addEventListener('hashchange', syncPage)
    return () => {
      window.removeEventListener('hashchange', syncPage)
    }
  }, [])

  return (
    <SidebarProvider
      open={sidebarOpen}
      onOpenChange={setSidebarOpen}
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
              <SidebarMenu aria-label="Documents">
                {documentPages.map(({ id, label, href, icon: Icon }) => (
                  <SidebarMenuItem key={id}>
                    <SidebarMenuButton
                      render={<a href={href} />}
                      isActive={currentPage === id}
                      aria-current={currentPage === id ? 'page' : undefined}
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
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-(--header-height) shrink-0 items-center border-b border-border">
          <div className="flex w-full min-w-0 items-center gap-1 px-4 lg:gap-2 lg:px-6">
            <SidebarTrigger
              aria-label="Mostra o nascondi la barra laterale"
              className="-ml-1"
            />
            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-wrap">
                {getBreadcrumbItems(currentPage).map((item, index, items) => (
                  <Fragment key={item.label}>
                    {index > 0 ? <BreadcrumbSeparator /> : null}
                    <BreadcrumbItem>
                      {index === items.length - 1 ? (
                        <BreadcrumbPage>{item.label}</BreadcrumbPage>
                      ) : item.href ? (
                        <BreadcrumbLink href={item.href}>
                          {item.label}
                        </BreadcrumbLink>
                      ) : (
                        <span>{item.label}</span>
                      )}
                    </BreadcrumbItem>
                  </Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              <Sun
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              <Switch
                aria-label="Attiva o disattiva modalità scura"
                checked={isDark}
                onCheckedChange={(checked) =>
                  setTheme(checked ? 'dark' : 'light')
                }
                title={
                  isDark ? 'Passa a modalità chiara' : 'Passa a modalità scura'
                }
              />
              <Moon
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
            </div>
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
                  : currentPage === 'europe-income-compensation'
                    ? 'European income and rent project'
                    : currentPage === 'europe-regional-opportunity'
                      ? 'European regional opportunity project'
                      : currentPage === 'europe-bivariate-map'
                        ? 'European bivariate map project'
                        : currentPage === 'salary-purchasing-power'
                          ? 'Salary purchasing power project'
                          : 'UI components gallery'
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
          {currentPage === 'europe-regional-opportunity' ? (
            <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Caricamento progetto…</div>}>
              <EuropeRegionalOpportunityProjectPage />
            </Suspense>
          ) : null}
          {currentPage === 'europe-bivariate-map' ? (
            <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Caricamento mappa bivariata…</div>}>
              <EuropeBivariateMapProjectPage />
            </Suspense>
          ) : null}
          {currentPage === 'salary-purchasing-power' ? (
            <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Caricamento calcolatore…</div>}>
              <SalaryPurchasingPowerProjectPage />
            </Suspense>
          ) : null}
          {currentPage === 'documents-ui-components' ? (
            <Suspense fallback={<div className="p-6 text-sm text-muted-foreground">Caricamento documenti…</div>}>
              <UiComponentsPage />
            </Suspense>
          ) : null}
        </main>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  )
}
