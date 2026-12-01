// @ts-check

const sources = new Map([
  [
    'cnel-contract-family',
    [
      'CNEL',
      'https://www.cnel.it/media/docs/default-source/archivio-contratti---cartelle-excel/principali-ccnl-storici.xlsx?sfvrsn=3f0d85db_3',
    ],
  ],
  [
    'federmeccanica-ccnl-2021',
    [
      'Federmeccanica',
      'https://www.federmeccanica.it/relazioni-industriali/contratto-collettivo-nazionale-di-lavoro-ccnl.html',
    ],
  ],
  [
    'fim-c3-2023-table',
    [
      'FIM-CISL',
      'https://www.fim-cisl.it/2023/06/07/ccnl-metalmeccanici-federmeccanica-assistal-aumenti-giugno-2023/',
    ],
  ],
  [
    'fim-c3-2024-adjustment',
    [
      'FIM-CISL',
      'https://www.fim-cisl.it/2024/06/07/federmeccanica-assistal-13752-di-aumento-per-i-lavoratori-dellindustria-metalmeccanica/',
    ],
  ],
  [
    'istat-foi-rivaluta-table',
    [
      'ISTAT',
      'https://rivaluta.istat.it/Rivaluta/TavoleStream.action?meseA=Ottobre&annoA=2026&tav=7&ultimoAnno=2026&ultimoMese=Ottobre',
    ],
  ],
  [
    'istat-foi-transition',
    [
      'ISTAT',
      'https://www.istat.it/notizia/indice-dei-prezzi-per-le-rivalutazioni-monetarie/',
    ],
  ],
  [
    'istat-foi-linking-method',
    [
      'ISTAT',
      'https://www.istat.it/wp-content/uploads/2026/01/NM_variazioni_coefficienti_2026.pdf',
    ],
  ],
])

const documentUrls = new Map([
  [
    'fim-c3-2023-table',
    'https://www.fim-cisl.it/wp-content/uploads/2023/06/Flyer-A4-ridotto-aumenti-Giugno-2023-Fim-Cisl-1-1.pdf',
  ],
])

const publisherHosts = new Map([
  ['CNEL', new Set(['www.cnel.it'])],
  ['Federmeccanica', new Set(['www.federmeccanica.it'])],
  ['FIM-CISL', new Set(['www.fim-cisl.it'])],
  ['ISTAT', new Set(['www.istat.it', 'rivaluta.istat.it'])],
])

/**
 * Validate this intentionally bounded, source-reviewed sample.
 * @param {unknown} input
 */
export function assertValidCcnlFoiSample(input) {
  const sample = object(input, 'fixture')
  check(sample.schemaVersion === 1, 'schemaVersion must be 1')
  check(
    sample.datasetId === 'ccnl-foi-c3-validation-sample',
    'unexpected datasetId',
  )

  const sourceRecords = list(sample.sources, 7, 'sources')
  /** @type {Set<string>} */
  const sourceIds = new Set()
  for (const [index, item] of sourceRecords.entries()) {
    const source = object(item, `sources[${index}]`)
    const id = text(source.id, `sources[${index}].id`)
    const expected = sources.get(id)
    if (!expected) throw new Error(`unexpected source ID ${id}`)
    const publisher = text(source.publisher, `sources[${index}].publisher`)
    const url = text(source.url, `sources[${index}].url`)
    check(
      publisher === expected[0] && url === expected[1],
      `source ${id} does not match its verified provenance`,
    )
    validateUrl(url, publisher, `sources[${index}].url`)
    text(source.title, `sources[${index}].title`)
    text(source.evidenceStatus, `sources[${index}].evidenceStatus`)
    date(source.accessedOn, `sources[${index}].accessedOn`)
    if (source.publishedOn !== undefined) {
      date(source.publishedOn, `sources[${index}].publishedOn`)
    }
    if (id === 'fim-c3-2023-table') {
      check(source.publishedOn === '2023-06-07', 'incorrect 2023 source date')
      check(
        source.documentUrl === documentUrls.get(id),
        '2023 source must retain its verified table PDF URL',
      )
      validateUrl(source.documentUrl, publisher, '2023 source documentUrl')
    } else {
      check(source.documentUrl === undefined, `${id} has an unverified document URL`)
    }
    check(!sourceIds.has(id), `duplicate source ID ${id}`)
    sourceIds.add(id)
  }
  for (const id of sources.keys()) {
    check(sourceIds.has(id), `missing required source ${id}`)
  }

  const contract = object(sample.contract, 'contract')
  check(contract.cnelContractCode === 'C011', 'contract code must be C011')
  check(
    contract.cnelVersionRecordStatus === 'not-verified',
    'exact CNEL version record must remain not-verified',
  )
  text(contract.title, 'contract.title')
  check(date(contract.signedOn, 'contract.signedOn') === '2021-02-05', 'wrong CCNL date')
  const classification = object(contract.classification, 'contract.classification')
  check(
    classification.code === 'C3' &&
      classification.label === 'C3 (former level 5)',
    'classification must be C3 (former level 5)',
  )
  check(
    contract.wageComponent === 'tabular-minimum' &&
      contract.currency === 'EUR' &&
      contract.payPeriod === 'month' &&
      contract.amountBasis === 'gross',
    'contract values must be gross EUR monthly tabular minimums',
  )
  check(contract.actualSalaryIncluded === false, 'actual salaries are not included')
  references(contract.sourceIds, sourceIds, 'contract.sourceIds')
  includes(contract.sourceIds, [
    'cnel-contract-family',
    'federmeccanica-ccnl-2021',
  ], 'contract.sourceIds')

  const levels = list(sample.wageLevels, 2, 'wageLevels')
  const june2023 = object(levels[0], 'wageLevels[0]')
  const june2024 = object(levels[1], 'wageLevels[1]')
  const baseAmount = money(june2023.amount, 'wageLevels[0].amount')
  const derivedAmount = money(june2024.amount, 'wageLevels[1].amount')
  date(june2023.effectiveFrom, 'wageLevels[0].effectiveFrom')
  date(june2024.effectiveFrom, 'wageLevels[1].effectiveFrom')
  check(
    june2023.effectiveFrom === '2023-06-01' &&
      baseAmount === 1993.04 &&
      june2023.evidenceStatus === 'published',
    'June 2023 level must be the published 1993.04 EUR/month minimum',
  )
  check(
    june2024.effectiveFrom === '2024-06-01' &&
      june2024.evidenceStatus === 'derived-from-published-sources',
    'June 2024 level must be derived and effective 2024-06-01',
  )
  references(june2023.sourceIds, sourceIds, 'wageLevels[0].sourceIds')
  references(june2024.sourceIds, sourceIds, 'wageLevels[1].sourceIds')
  includes(june2023.sourceIds, ['fim-c3-2023-table'], 'wageLevels[0].sourceIds')
  includes(
    june2024.sourceIds,
    ['fim-c3-2023-table', 'fim-c3-2024-adjustment'],
    'wageLevels[1].sourceIds',
  )
  const derivation = object(june2024.derivation, 'wageLevels[1].derivation')
  check(
    derivation.method === 'published-minimum-plus-published-adjustment' &&
      derivation.baseEffectiveFrom === '2023-06-01' &&
      derivation.adjustmentId === 'c3-minimum-adjustment-2024-06',
    'June 2024 derivation must link the June 2023 level and adjustment',
  )

  const adjustment = object(
    list(sample.adjustments, 1, 'adjustments')[0],
    'adjustments[0]',
  )
  const increase = money(adjustment.amount, 'adjustments[0].amount')
  check(
    adjustment.id === 'c3-minimum-adjustment-2024-06' &&
      adjustment.effectiveFrom === '2024-06-01' &&
      increase === 137.52 &&
      adjustment.currency === 'EUR' &&
      adjustment.payPeriod === 'month' &&
      adjustment.component === 'tabular-minimum-increase' &&
      adjustment.evidenceStatus === 'published',
    'adjustment must be the published 137.52 EUR/month increase effective 2024-06-01',
  )
  references(adjustment.sourceIds, sourceIds, 'adjustments[0].sourceIds')
  includes(
    adjustment.sourceIds,
    ['fim-c3-2024-adjustment'],
    'adjustments[0].sourceIds',
  )
  check(
    strings(adjustment.methodologicalNotes, 'adjustments[0].methodologicalNotes')
      .some((note) => note.includes('IPCA-NEI, not FOI')),
    'adjustment methodology must distinguish IPCA-NEI from FOI',
  )
  check(
    Math.round((baseAmount + increase) * 100) ===
      Math.round(derivedAmount * 100),
    'June 2024 minimum must equal the June 2023 minimum plus its adjustment',
  )
  check(
    june2024.effectiveFrom === adjustment.effectiveFrom,
    'June 2024 level and adjustment must share an effective date',
  )

  const foi = object(sample.foiSeries, 'foiSeries')
  check(
    text(foi.seriesId, 'foiSeries.seriesId').length > 0 &&
      text(foi.name, 'foiSeries.name').length > 0 &&
      foi.frequency === 'monthly' &&
      foi.unit === 'index points' &&
      foi.indexBase === '2015=100' &&
      foi.tobaccoExcluded === true,
    'FOI series must be monthly, excluding tobacco, in 2015=100 index points',
  )
  references(foi.sourceIds, sourceIds, 'foiSeries.sourceIds')
  const methodology = strings(
    foi.methodologicalNotes,
    'foiSeries.methodologicalNotes',
  ).join(' ')
  check(
    methodology.includes('1.214') &&
      methodology.includes('ECOICOP v2') &&
      methodology.includes('no cross-break'),
    'FOI methodology must document the linking coefficient and continuity break',
  )
  const observation = object(
    list(foi.observations, 1, 'foiSeries.observations')[0],
    'foiSeries.observations[0]',
  )
  check(
    month(observation.period) === '2024-06' &&
      observation.value === 119.5 &&
      observation.indexBase === '2015=100' &&
      observation.unit === 'index points' &&
      observation.tobaccoExcluded === true &&
      observation.evidenceStatus === 'manually-verified',
    'FOI observation must be the verified June 2024 value of 119.5 points',
  )
  references([observation.sourceId], sourceIds, 'FOI observation.sourceId')
  check(
    observation.sourceId === 'istat-foi-rivaluta-table',
    'FOI observation must cite the official Rivaluta table',
  )
  const locator = object(observation.sourceLocator, 'FOI source locator')
  check(
    locator.sheet === 'Indici-Generale senza tabacchi' &&
      locator.baseSection === 'Base 2015=100' &&
      locator.row === 2024 &&
      locator.column === 'GIU',
    'FOI observation must retain the verified workbook cell locator',
  )

  const coverage = object(sample.coverage, 'coverage')
  check(
    hasValues(coverage.wageLevelEffectiveDates, ['2023-06-01', '2024-06-01']) &&
      hasValues(coverage.foiPeriods, ['2024-06']),
    'coverage must contain only the verified dates and period',
  )
  check(
    coverage.interpolation === 'none' && coverage.extrapolation === 'none',
    'interpolation and extrapolation must both be disabled',
  )
  check(
    coverage.actualSalariesIncluded === false,
    'coverage.actualSalariesIncluded must be false',
  )
}

/** @param {unknown} value @param {string} label */
function object(value, label) {
  if (!isRecord(value)) {
    throw new Error(`${label} must be an object`)
  }
  return value
}

/** @param {unknown} value @param {number} length @param {string} label */
function list(value, length, label) {
  if (!Array.isArray(value) || value.length !== length) {
    throw new Error(`${label} must contain exactly ${length} record(s)`)
  }
  return value
}

/** @param {unknown} value @param {string} label */
function text(value, label) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} must be a non-empty string`)
  }
  return value
}

/** @param {unknown} value @param {string} label */
function date(value, label) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${label} must be a valid YYYY-MM-DD date`)
  }
  const parsed = new Date(`${value}T00:00:00.000Z`)
  if (
    Number.isNaN(parsed.valueOf()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    throw new Error(`${label} must be a valid YYYY-MM-DD date`)
  }
  return value
}

/** @param {unknown} value @param {string} label */
function money(value, label) {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value <= 0 ||
    Math.abs(value * 100 - Math.round(value * 100)) >= 1e-8
  ) {
    throw new Error(`${label} must be a positive EUR amount with cents`)
  }
  return value
}

/** @param {unknown} value @param {Set<string>} sourceIds @param {string} label */
function references(value, sourceIds, label) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error(`${label} must contain source IDs`)
  }
  for (const id of value) {
    check(typeof id === 'string' && sourceIds.has(id), `${label} has an unknown source ID`)
  }
}

/** @param {unknown} value @param {string[]} required @param {string} label */
function includes(value, required, label) {
  check(
    Array.isArray(value) && required.every((item) => value.includes(item)),
    `${label} is missing required provenance`,
  )
}

/** @param {unknown} value @param {string} label */
function strings(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array of strings`)
  }
  const result = []
  for (const item of value) {
    if (typeof item !== 'string') {
      throw new Error(`${label} must be an array of strings`)
    }
    result.push(item)
  }
  return result
}

/** @param {unknown} value @param {unknown} publisher @param {string} label */
function validateUrl(value, publisher, label) {
  const url = new URL(text(value, label))
  const hosts = typeof publisher === 'string' ? publisherHosts.get(publisher) : undefined
  check(url.protocol === 'https:' && hosts?.has(url.hostname), `${label} must use its publisher's HTTPS host`)
}

/** @param {unknown} value */
function month(value) {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new Error('FOI period must be a valid YYYY-MM month')
  }
  return value
}

/** @param {unknown} value @param {string[]} expected */
function hasValues(value, expected) {
  return (
    Array.isArray(value) &&
    value.length === expected.length &&
    expected.every((item, index) => value[index] === item)
  )
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** @param {unknown} condition @param {string} message */
function check(condition, message) {
  if (!condition) throw new Error(message)
}
