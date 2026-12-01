import ExcelJS from 'exceljs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const sourceUrl =
  'https://www.istat.it/wp-content/uploads/2025/12/Tavole-allegate-2025-1.xlsx'
const outputPath = resolve('public/data/gdp-per-capita.json')
const expectedPeriods = [2022, 2023, 2024]

const sourceTerritories = [
  { id: 'ITC1', name: 'Piemonte', level: 'region' },
  { id: 'ITC2', name: "Valle d'Aosta / Vallée d'Aoste", level: 'region' },
  { id: 'ITC4', name: 'Lombardia', level: 'region' },
  {
    id: 'ITD1',
    name: 'Provincia Autonoma Bolzano / Bozen',
    level: 'autonomous-province',
  },
  {
    id: 'ITD2',
    name: 'Provincia Autonoma Trento',
    level: 'autonomous-province',
  },
  { id: 'ITD3', name: 'Veneto', level: 'region' },
  { id: 'ITD4', name: 'Friuli-Venezia Giulia', level: 'region' },
  { id: 'ITD5', name: 'Emilia-Romagna', level: 'region' },
  { id: 'ITE1', name: 'Toscana', level: 'region' },
  { id: 'ITE2', name: 'Umbria', level: 'region' },
  { id: 'ITE3', name: 'Marche', level: 'region' },
  { id: 'ITE4', name: 'Lazio', level: 'region' },
  { id: 'ITF1', name: 'Abruzzo', level: 'region' },
  { id: 'ITF2', name: 'Molise', level: 'region' },
  { id: 'ITF3', name: 'Campania', level: 'region' },
  { id: 'ITF4', name: 'Puglia', level: 'region' },
  { id: 'ITF5', name: 'Basilicata', level: 'region' },
  { id: 'ITF6', name: 'Calabria', level: 'region' },
  { id: 'ITG1', name: 'Sicilia', level: 'region' },
  { id: 'ITG2', name: 'Sardegna', level: 'region' },
  { id: 'ITC3', name: 'Liguria', level: 'region' },
]

const territoryByLabel = new Map(
  sourceTerritories.map((territory) => [territory.name, territory]),
)
const aggregateLabels = new Set([
  'Nord-ovest',
  'Nord-est',
  'Centro',
  'Centro-nord',
  'Mezzogiorno',
])

const response = await fetch(sourceUrl)
if (!response.ok) {
  throw new Error(`ISTAT download failed: HTTP ${response.status}`)
}

const workbook = new ExcelJS.Workbook()
await workbook.xlsx.load(await response.arrayBuffer())

const sheet = workbook.getWorksheet('Tav.1')
if (!sheet) {
  throw new Error('ISTAT workbook is missing worksheet "Tav.1"')
}

const title = String(sheet.getCell('A1').value ?? '')
if (
  !title.includes('PIL PER ABITANTE') ||
  !title.includes('valori correnti in migliaia di euro')
) {
  throw new Error(`Unexpected ISTAT table title: ${title}`)
}

const headers = expectedPeriods.map((_, index) =>
  Number(sheet.getRow(2).getCell(index + 2).value),
)
if (headers.some((period, index) => period !== expectedPeriods[index])) {
  throw new Error(`Unexpected ISTAT periods: ${headers.join(', ')}`)
}
if (String(sheet.getCell('A2').value).trim() !== 'TERRITORIO') {
  throw new Error('Unexpected ISTAT territorial table layout')
}

const observations = []
const foundTerritories = new Set()
const territories = [
  { id: 'IT', name: 'Italia', level: 'country' },
  ...sourceTerritories,
]

for (let rowNumber = 3; rowNumber <= sheet.rowCount; rowNumber += 1) {
  const row = sheet.getRow(rowNumber)
  const label = String(row.getCell(1).value ?? '').trim()
  const territory =
    label === 'Italia'
      ? territories[0]
      : territoryByLabel.get(label)

  if (!territory) {
    if (label && !aggregateLabels.has(label)) {
      throw new Error(`Unexpected ISTAT territory row: ${label}`)
    }
    continue
  }
  if (foundTerritories.has(territory.id)) {
    throw new Error(`Duplicate ISTAT territory row: ${label}`)
  }
  foundTerritories.add(territory.id)

  for (const [index, period] of expectedPeriods.entries()) {
    const value = row.getCell(index + 2).value
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new Error(`Missing or invalid value for ${label}, ${period}`)
    }

    observations.push({
      indicatorId: 'gdp-per-capita-current-prices',
      territoryId: territory.id,
      period: String(period),
      value,
    })
  }
}

const expectedTerritoryIds = new Set(['IT', ...sourceTerritories.map(({ id }) => id)])
if (
  foundTerritories.size !== expectedTerritoryIds.size ||
  [...expectedTerritoryIds].some((id) => !foundTerritories.has(id))
) {
  const missing = [...expectedTerritoryIds].filter(
    (id) => !foundTerritories.has(id),
  )
  throw new Error(`ISTAT workbook is missing territories: ${missing.join(', ')}`)
}

const dataset = {
  indicator: {
    id: 'gdp-per-capita-current-prices',
    name: 'GDP per capita (current prices)',
    description:
      'Gross domestic product per inhabitant at current prices; annual regional estimates.',
    unit: 'thousand euro per inhabitant',
    source: 'ISTAT',
    nativeFrequency: 'annual',
  },
  territories,
  metadata: {
    source: 'ISTAT, Conti economici territoriali 2022–2024, Tavola 1',
    sourceUrl,
    retrievedAt: new Date().toISOString().slice(0, 10),
    sourceVersion: '2025-12-22',
    edition: '2022–2024 (published 22 December 2025)',
    methodologicalNotes: [
      'The official table reports GDP per inhabitant at current prices in thousands of euro. This nominal series is separate from, and must not be mixed with, the chain-linked L_2020 series.',
      'The release reports 2022 as final, 2023 as semi-definitive, and 2024 as preliminary estimates.',
      'The workbook provides territory labels but no codes. Labels are mapped to the official ISTAT GDP territorial codes documented in docs/data-sources.md; Bolzano (ITD1) and Trento (ITD2) remain separate, with no Trentino-Alto Adige aggregate.',
      'Regional time coverage in this downloadable table is 2022–2024. The official historical series from 1995 is described in ISTATData but was not retrievable while its SDMX host was unavailable.',
    ],
  },
  observations,
}

validateDataset(dataset)
await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, `${JSON.stringify(dataset, null, 2)}\n`)

console.log(
  `Wrote ${observations.length} observations for ${sourceTerritories.length} source territories and Italy to ${outputPath}`,
)

function validateDataset(value) {
  const territoryIds = new Set(value.territories.map(({ id }) => id))
  const observationKeys = new Set()

  if (value.indicator.nativeFrequency !== 'annual') {
    throw new Error('GDP dataset must use annual frequency')
  }

  for (const observation of value.observations) {
    const key = `${observation.territoryId}:${observation.period}`
    if (
      observation.indicatorId !== value.indicator.id ||
      !territoryIds.has(observation.territoryId) ||
      !expectedPeriods.map(String).includes(observation.period) ||
      !Number.isFinite(observation.value) ||
      observation.value <= 0 ||
      observationKeys.has(key)
    ) {
      throw new Error(`Invalid or duplicate observation: ${key}`)
    }
    observationKeys.add(key)
  }

  if (observationKeys.size !== expectedTerritoryIds.size * expectedPeriods.length) {
    throw new Error('GDP dataset does not contain a full territory/period grid')
  }
}
