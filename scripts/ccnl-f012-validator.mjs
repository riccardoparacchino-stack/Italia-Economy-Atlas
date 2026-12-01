// @ts-check

const expectedRows = [
  ["2025-02-01", 1085.21, 513.73, 10.33, 1609.27, 9.30],
  ["2026-03-01", 1135.21, 513.73, 10.33, 1659.27, 9.59],
  ["2027-03-01", 1185.21, 513.73, 10.33, 1709.27, 9.88],
]

const expectedSources = new Map([
  ["fillea-cooperative-tables-2025-2027", "https://www.filleacgil.net/images/DAL-2024/ARCHIVIO-PRECEDENTE/ORGANIZZAZIONE/CONTRATTI_E_TABELLE/EDILIZIA/Tabelle_salariali_edilizia_COOPERATIVE_2025_2026_2027.pdf"],
  ["signed-f012-renewal-2025", "https://ance.it/2025/02/rinnovato-il-contratto-collettivo-nazionale-di-lavoro-delledilizia/"],
  ["legacoop-renewal-confirmation", "https://www.legacoop.coop/rinnovato-il-ccnl-imprese-edili-e-cooperative/"],
  ["cnel-f012-record", "https://osservatorioccnl.it/ccnl/lavoratori-dipendenti-delle-imprese-edili-ed-affini-e-delle-cooperative/accordi/212523"],
])

/** @param {unknown} input */
export function assertValidF012CooperativeSample(input) {
  const sample = object(input, "fixture")
  check(sample.schemaVersion === 1, "schemaVersion must be 1")
  check(sample.datasetId === "ccnl-f012-cooperative-level-i-sample", "unexpected datasetId")

  const contract = object(sample.contract, "contract")
  check(contract.cnelContractCode === "F012", "contract code must be F012")
  check(contract.cnelVersionRecordStatus === "corroborated-via-secondary-index", "CNEL direct retrieval limitation must remain explicit")
  check(contract.scope === "cooperative", "fixture must contain cooperative scope only")
  check(contract.signedOn === "2025-02-21" && contract.effectiveFrom === "2025-02-01" && contract.expiresOn === "2028-06-30", "incorrect agreement dates")
  check(contract.currency === "EUR" && contract.payPeriod === "month" && contract.amountBasis === "gross", "wage units must be gross EUR/month")
  check(contract.actualSalaryIncluded === false && contract.territorialAllowanceIncluded === false, "actual salary and local ITA must be excluded")
  const classification = object(contract.classification, "contract.classification")
  check(classification.code === "I" && classification.parameter === 100 && classification.label === "Livello I — operaio comune", "fixture must be level I / parameter 100")
  references(contract.sourceIds, expectedSources, "contract.sourceIds")

  const sourceRecords = list(sample.sources, 4, "sources")
  const ids = new Set()
  for (const [i, raw] of sourceRecords.entries()) {
    const source = object(raw, `sources[${i}]`)
    const id = text(source.id, `sources[${i}].id`)
    const expectedUrl = expectedSources.get(id)
    check(expectedUrl && source.url === expectedUrl, `unverified source URL for ${id}`)
    check(!ids.has(id), `duplicate source ${id}`)
    ids.add(id)
    text(source.publisher, `sources[${i}].publisher`)
    text(source.title, `sources[${i}].title`)
    text(source.evidenceStatus, `sources[${i}].evidenceStatus`)
    date(source.accessedOn, `sources[${i}].accessedOn`)
  }
  check(ids.size === expectedSources.size, "missing required source records")
  references(contract.sourceIds, ids, "contract.sourceIds")

  const rows = list(sample.wageTables, 3, "wageTables")
  for (let i = 0; i < rows.length; i++) {
    const row = object(rows[i], `wageTables[${i}]`)
    const [effectiveFrom, base, contingency, edr, total, hourly] = expectedRows[i]
    check(date(row.effectiveFrom, `wageTables[${i}].effectiveFrom`) === effectiveFrom, "unexpected effective date or order")
    check(row.classificationCode === "I" && row.classificationParameter === 100 && row.classificationLabel === "operaio comune", "classification changed")
    for (const [field, expected] of [["minimumBasePay",base],["contingency",contingency],["edr",edr],["monthlyTotalExcludingITA",total],["hourlyRate",hourly]]) {
      check(money(row[field], `wageTables[${i}].${field}`) === expected, `incorrect ${field} for ${effectiveFrom}`)
    }
    check(Math.round((row.minimumBasePay + row.contingency + row.edr) * 100) === Math.round(row.monthlyTotalExcludingITA * 100), "monthly total does not equal its published components")
    check(row.evidenceStatus === "manually-verified-published-table", "each row must remain manually verified")
    references(row.sourceIds, ids, `wageTables[${i}].sourceIds`)
    check(row.sourceIds.includes("fillea-cooperative-tables-2025-2027") && row.sourceIds.includes("signed-f012-renewal-2025"), "wage row missing primary evidence")
  }

  const methodology = object(sample.methodology, "methodology")
  check(methodology.monthlyTotalFormula === "minimumBasePay + contingency + edr", "incorrect total formula")
  check(Array.isArray(methodology.excludedComponents) && methodology.excludedComponents.includes("indennita-territoriale-di-settore (ITA)"), "ITA exclusion must be explicit")
  check(Array.isArray(methodology.notes) && methodology.notes.some(note => note.includes("2018–2023")) && methodology.notes.some(note => note.includes("PDF extraction automation")), "coverage and automation caveats must remain explicit")

  const coverage = object(sample.coverage, "coverage")
  check(JSON.stringify(coverage.effectiveDates) === JSON.stringify(expectedRows.map(row => row[0])), "coverage dates do not match verified rows")
  check(coverage.interpolation === "none" && coverage.extrapolation === "none", "interpolation and extrapolation are prohibited")
  check(coverage.actualSalariesIncluded === false && coverage.territorialAllowanceIncluded === false, "coverage must exclude actual salaries and ITA")
}

/** @param {unknown} value @param {string} label */
function object(value, label) {
  check(typeof value === "object" && value !== null && !Array.isArray(value), `${label} must be an object`)
  return /** @type {Record<string, any>} */ (value)
}
/** @param {unknown} value @param {number} length @param {string} label */
function list(value, length, label) {
  check(Array.isArray(value) && value.length === length, `${label} must contain exactly ${length} records`)
  return value
}
/** @param {unknown} value @param {string} label */
function text(value, label) {
  check(typeof value === "string" && value.trim().length > 0, `${label} must be non-empty text`)
  return value
}
/** @param {unknown} value @param {string} label */
function date(value, label) {
  check(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value), `${label} must be YYYY-MM-DD`)
  const parsed = new Date(`${value}T00:00:00.000Z`)
  check(!Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0,10) === value, `${label} is not a valid date`)
  return value
}
/** @param {unknown} value @param {string} label */
function money(value, label) {
  check(typeof value === "number" && Number.isFinite(value) && value > 0 && Math.abs(value * 100 - Math.round(value * 100)) < 1e-8, `${label} must be a positive amount with cents`)
  return value
}
/** @param {unknown} value @param {Map<string,string>} known @param {string} label */
function references(value, known, label) {
  check(Array.isArray(value) && value.length > 0 && value.every(id => typeof id === "string" && known.has(id)), `${label} contains unknown or missing source IDs`)
}
/** @param {unknown} condition @param {string} message */
function check(condition, message) {
  if (!condition) throw new Error(message)
}
