import { ArrowRight, Briefcase, ChartLine, ChartLineUp, Clock, CurrencyEur, MapTrifold } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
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

export function ProjectsPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-4 md:p-6 lg:p-8">
      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Economic analysis
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
        <p className="max-w-2xl text-muted-foreground">
          Explore focused calculations built from public economic data.
        </p>
      </header>

      <section aria-label="Available projects" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card className="h-full">
          <CardHeader>
            <CardAction>
              <Badge variant="secondary">Torino · mobilità urbana</Badge>
            </CardAction>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
              <Clock aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Torino in 20 minuti</CardTitle>
            <CardDescription>
              Scopri come cambia l’area raggiungibile a piedi, in bici, in auto
              o con i mezzi pubblici.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Mappa di raggiungibilità · tempo regolabile · luoghi d’esempio
          </CardContent>
          <CardFooter className="mt-auto justify-end border-t">
            <Button
              render={<a href="#/projects/torino-in-20-minuti" />}
              variant="default"
            >
              Esplora
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardAction>
              <Badge variant="secondary">Eurostat · HICP</Badge>
            </CardAction>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
              <CurrencyEur aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Potere d’acquisto dello stipendio</CardTitle>
            <CardDescription>
              Calcola la perdita o il recupero di potere d’acquisto della tua
              serie di stipendi rispetto all’inflazione HICP del paese UE.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            27 paesi UE · HICP generale 1996–2025 · media retribuzioni nazionali
          </CardContent>
          <CardFooter className="mt-auto justify-end border-t">
            <Button
              render={<a href="#/projects/salary-purchasing-power" />}
              variant="default"
            >
              Calcola
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardAction>
              <Badge variant="secondary">Eurostat · NUTS 1</Badge>
            </CardAction>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
              <MapTrifold aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Mappa bivariata NUTS 1</CardTitle>
            <CardDescription>
              Incrocia reddito disponibile pro capite e retribuzione per
              dipendente su una matrice colore 3×3.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            92 macroregioni EU-27 · terzili e intervalli · scatter collegato
          </CardContent>
          <CardFooter className="mt-auto justify-end border-t">
            <Button
              render={<a href="#/projects/europe-bivariate-map" />}
              variant="default"
            >
              Esplora
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardAction>
              <Badge variant="secondary">Eurostat · NUTS 2</Badge>
            </CardAction>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
              <Briefcase aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Opportunità e lavoro nelle regioni UE</CardTitle>
            <CardDescription>
              Esplora occupazione (15–64), disoccupazione (15–74), istruzione,
              accesso digitale, popolazione e speranza di vita.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            256 regioni NUTS 2 · 6 indicatori annuali · 27 paesi UE
          </CardContent>
          <CardFooter className="mt-auto justify-end border-t">
            <Button
              render={<a href="#/projects/europe-regional-opportunity" />}
              variant="default"
            >
              Esplora
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardAction>
              <Badge variant="secondary">Eurostat · UE-27</Badge>
            </CardAction>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
              <ChartLine aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Reddito e affitti in Europa</CardTitle>
            <CardDescription>
              Confronta gli indici nazionali di reddito disponibile e prezzi
              degli affitti; esplora anche il reddito NUTS 1.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            27 nazioni · 92 macroregioni NUTS 1 · base comune 2015=100
          </CardContent>
          <CardFooter className="mt-auto justify-end border-t">
            <Button
              render={<a href="#/projects/europe-income-compensation" />}
              variant="default"
            >
              Esplora
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardFooter>
        </Card>
        <Card className="h-full">
          <CardHeader>
            <CardAction>
              <Badge variant="secondary">Eurostat · 2024</Badge>
            </CardAction>
            <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-muted text-foreground">
              <ChartLineUp aria-hidden="true" className="size-5" />
            </div>
            <CardTitle>Confronto PIL pro capite</CardTitle>
            <CardDescription>
              Confronta il PIL pro capite di un territorio con il valore medio
              nazionale più recente.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            21 unità territoriali · valori annuali in euro per abitante
          </CardContent>
          <CardFooter className="mt-auto justify-end border-t">
            <Button
              render={<a href="#/projects/gdp-comparison" />}
              variant="default"
            >
              Calcola
              <ArrowRight aria-hidden="true" />
            </Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  )
}
