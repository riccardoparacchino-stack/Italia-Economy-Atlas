import { useEffect, useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Equals, Trophy } from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  isNormalizedDataset,
  type NormalizedDataset,
  type Territory,
} from '@/data/model'

const averageTolerance = 5
const dataPath = new URL(
  'data/gdp-per-capita-eurostat.json',
  document.baseURI,
).toString()
const euroFormat = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const percentFormat = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

function getValue(
  dataset: NormalizedDataset,
  territoryId: string,
  year: number,
): number | undefined {
  return dataset.observations.find(
    (observation) =>
      observation.territoryId === territoryId &&
      observation.period === String(year),
  )?.value
}

function formatEuro(value: number | undefined) {
  return value === undefined ? '—' : euroFormat.format(value)
}

export function GdpComparisonProjectPage() {
  const [dataset, setDataset] = useState<NormalizedDataset | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [territoryId, setTerritoryId] = useState('')
  const [hasCalculated, setHasCalculated] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function loadDataset() {
      try {
        const response = await fetch(dataPath, { signal: controller.signal })
        if (!response.ok) {
          throw new Error('Richiesta dataset non riuscita: HTTP ' + response.status)
        }
        const payload: unknown = await response.json()
        if (
          !isNormalizedDataset(payload) ||
          payload.indicator.id !== 'gdp-per-capita-eurostat'
        ) {
          throw new Error('Il dataset PIL non corrisponde al modello atteso')
        }
        setDataset(payload)
        setLoadError(null)
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadError(
          error instanceof Error ? error.message : 'Errore sconosciuto',
        )
      }
    }

    void loadDataset()
    return () => controller.abort()
  }, [])

  const territories = useMemo(() => {
    return (dataset?.territories ?? [])
      .filter((territory) => territory.level !== 'country')
      .sort((a, b) => a.name.localeCompare(b.name, 'it'))
  }, [dataset])
  const referenceYear = useMemo(() => {
    if (!dataset) return 2024
    const availableYears = dataset.observations.map((observation) =>
      Number(observation.period),
    )
    return availableYears.length ? Math.max(...availableYears) : 2024
  }, [dataset])
  const selectedTerritory = territories.find(
    (territory) => territory.id === territoryId,
  )
  const selectedValue =
    dataset && territoryId
      ? getValue(dataset, territoryId, referenceYear)
      : undefined
  const nationalValue =
    dataset ? getValue(dataset, 'IT', referenceYear) : undefined
  const allTerritoryValues = territories
    .map((territory) => ({
      territory,
      value: dataset
        ? getValue(dataset, territory.id, referenceYear)
        : undefined,
    }))
    .filter(
      (row): row is { territory: Territory; value: number } =>
        row.value !== undefined,
    )
  const selectedRank =
    selectedValue === undefined
      ? undefined
      : 1 + allTerritoryValues.filter((row) => row.value > selectedValue).length
  const deviation =
    selectedValue === undefined || nationalValue === undefined || nationalValue === 0
      ? undefined
      : ((selectedValue - nationalValue) / nationalValue) * 100
  const topPercent =
    selectedRank === undefined || allTerritoryValues.length === 0
      ? undefined
      : (selectedRank / allTerritoryValues.length) * 100

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (territoryId && selectedValue !== undefined && nationalValue !== undefined) {
      setHasCalculated(true)
    }
  }

  const status =
    deviation === undefined
      ? null
      : Math.abs(deviation) <= averageTolerance
        ? {
            label: 'Nella media',
            description: 'Entro il ±5% dal valore nazionale.',
            icon: Equals,
          }
        : deviation > 0
          ? {
              label: 'Sopra la media',
              description: 'Rispetto al PIL pro capite nazionale.',
              icon: ArrowUp,
            }
          : {
              label: 'Sotto la media',
              description: 'Rispetto al PIL pro capite nazionale.',
              icon: ArrowDown,
            }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 p-4 md:p-6 lg:p-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#/projects">Projects</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Confronto PIL pro capite</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="space-y-2">
        <p className="text-sm font-medium text-muted-foreground">
          Progetto · dati Eurostat
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Confronto PIL pro capite
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Confronta il PIL pro capite del territorio scelto con il valore
          nazionale più recente disponibile, riferito al {referenceYear}.
        </p>
      </header>

      {loadError ? (
        <Card role="alert">
          <CardHeader>
            <CardTitle>Impossibile caricare i dati</CardTitle>
            <CardDescription>{loadError}</CardDescription>
          </CardHeader>
        </Card>
      ) : !dataset ? (
        <Card aria-busy="true">
          <CardHeader>
            <CardTitle>Caricamento dati PIL</CardTitle>
            <CardDescription>
              Preparazione del confronto Eurostat {referenceYear}…
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Imposta il confronto</CardTitle>
              <CardDescription>
                Seleziona un territorio: il suo valore {referenceYear} viene letto dai
                dati Eurostat.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-6" onSubmit={handleSubmit}>
                <fieldset className="space-y-5">
                  <legend className="mb-4 text-base font-semibold">
                    PIL pro capite · anno {referenceYear}
                  </legend>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="gdp-territory">Regione o provincia autonoma</Label>
                      <Select
                        value={territoryId || null}
                        onValueChange={(value) => {
                          setTerritoryId(value ?? '')
                          setHasCalculated(false)
                        }}
                      >
                        <SelectTrigger
                          aria-required="true"
                          className="h-10 w-full"
                          id="gdp-territory"
                        >
                          <SelectValue placeholder="Seleziona un territorio" />
                        </SelectTrigger>
                        <SelectContent>
                          {territories.map((territory) => (
                            <SelectItem key={territory.id} value={territory.id}>
                              {territory.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Bolzano e Trento sono riportate come unità separate.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="gdp-value">
                        PIL per abitante · {referenceYear}
                      </Label>
                      <Input
                        aria-describedby="gdp-value-note"
                        className="h-10 tabular-nums"
                        id="gdp-value"
                        readOnly
                        value={formatEuro(selectedValue)}
                        placeholder="Seleziona prima un territorio"
                      />
                      <p className="text-xs text-muted-foreground" id="gdp-value-note">
                        Euro per abitante · prezzi di mercato correnti.
                      </p>
                    </div>
                  </div>

                  <fieldset
                    className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2"
                    disabled
                  >
                    <legend className="px-1 text-sm font-medium">
                      Opzioni retributive · non attive nel POC
                    </legend>
                    <div className="space-y-2">
                      <Label>Numero di mensilità</Label>
                      <ToggleGroup
                        aria-label="Numero di mensilità"
                        className="w-full"
                        defaultValue={['13']}
                        disabled
                      >
                        {['12', '13', '14'].map((monthCount) => (
                          <ToggleGroupItem
                            className="flex-1"
                            key={monthCount}
                            value={monthCount}
                            variant="outline"
                          >
                            {monthCount}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gdp-ccnl">CCNL</Label>
                      <Select disabled>
                        <SelectTrigger className="h-10 w-full" id="gdp-ccnl">
                          <SelectValue placeholder="Disponibile in seguito" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="unavailable">Non disponibile</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <p className="text-xs text-muted-foreground sm:col-span-2">
                      Questi campi sono riservati alle future funzioni
                      retributive e non modificano il confronto del PIL.
                    </p>
                  </fieldset>

                  <div className="space-y-3 border-t border-border pt-4">
                    <p className="text-sm text-muted-foreground">
                      Il riferimento è il valore nazionale Eurostat per l’Italia,
                      non la media aritmetica non ponderata delle regioni.
                      “Nella media” indica uno scostamento entro ±5%.
                    </p>
                    <Button
                      className="w-full sm:w-auto"
                      disabled={!territoryId || selectedValue === undefined}
                      type="submit"
                    >
                      Calcola
                    </Button>
                  </div>
                </fieldset>
              </form>
            </CardContent>
          </Card>

          {hasCalculated && status && deviation !== undefined ? (
            <Card aria-live="polite" className="border-primary/30">
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">
                    <status.icon aria-hidden="true" />
                    {status.label}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {selectedTerritory?.name} · {referenceYear}
                  </span>
                </div>
                <CardTitle className="text-2xl">
                  {selectedTerritory?.name}: {formatEuro(selectedValue)}
                </CardTitle>
                <CardDescription>
                  PIL pro capite nazionale: {formatEuro(nationalValue)}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">
                    Scostamento dal valore nazionale
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {deviation > 0 ? '+' : ''}
                    {percentFormat.format(deviation)}%
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {status.description}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/50 p-4">
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Trophy aria-hidden="true" className="size-4" />
                    Posizione tra le unità territoriali
                  </p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">
                    {topPercent === undefined
                      ? '—'
                      : 'Top ' + percentFormat.format(topPercent) + '%'}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {selectedRank}° su {allTerritoryValues.length} unità
                    territoriali, ordinate per PIL pro capite.
                  </p>
                </div>
              </CardContent>
              <CardContent className="border-t border-border pt-4 text-sm text-muted-foreground">
                La graduatoria comprende 21 unità Eurostat: 19 regioni e le
                province autonome di Bolzano e Trento, conteggiate separatamente.
                Fonte:{' '}
                <a
                  className="underline underline-offset-4 hover:text-foreground"
                  href={dataset.metadata.sourceUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  Eurostat · nama_10r_2gdp
                </a>
                . {formatEuro(selectedValue)} per abitante nel {referenceYear}.
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </div>
  )
}
