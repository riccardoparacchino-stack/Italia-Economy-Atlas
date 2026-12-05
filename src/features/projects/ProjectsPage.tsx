import { ArrowRight, ChartLineUp } from '@phosphor-icons/react'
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
