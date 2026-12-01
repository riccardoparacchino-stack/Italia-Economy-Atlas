import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { assertValidCcnlFoiSample } from './ccnl-foi-validator.mjs'

const fixtureUrl = new URL('../public/data/ccnl-foi-sample.json', import.meta.url)
const fixture = JSON.parse(await readFile(fileURLToPath(fixtureUrl), 'utf8'))

test('accepts the source-reviewed C3 and FOI sample', () => {
  assert.doesNotThrow(() => assertValidCcnlFoiSample(fixture))
})

test('rejects invalid dates, units and missing required values', () => {
  const invalidDate = structuredClone(fixture)
  invalidDate.wageLevels[0].effectiveFrom = '2023-02-30'
  assert.throws(() => assertValidCcnlFoiSample(invalidDate), /effectiveFrom/)

  const invalidUnit = structuredClone(fixture)
  invalidUnit.adjustments[0].payPeriod = 'year'
  assert.throws(() => assertValidCcnlFoiSample(invalidUnit), /adjustment must/)

  const missingValue = structuredClone(fixture)
  delete missingValue.foiSeries.observations[0].value
  assert.throws(() => assertValidCcnlFoiSample(missingValue), /FOI observation/)
})

test('rejects unapproved provenance and unresolved source references', () => {
  const changedUrl = structuredClone(fixture)
  changedUrl.sources.find((source) => source.id === 'fim-c3-2023-table').url =
    'https://www.fim-cisl.it/2023/06/07/another-page/'
  assert.throws(
    () => assertValidCcnlFoiSample(changedUrl),
    /verified provenance/,
  )

  const unknownSource = structuredClone(fixture)
  unknownSource.wageLevels[0].sourceIds = ['missing-source']
  assert.throws(
    () => assertValidCcnlFoiSample(unknownSource),
    /unknown source ID/,
  )
})

test('rejects inconsistent derived minimums and adjustments', () => {
  const changed = structuredClone(fixture)
  changed.wageLevels[1].amount = 2130.57
  assert.throws(
    () => assertValidCcnlFoiSample(changed),
    /must equal the June 2023 minimum/,
  )
})

test('rejects extra history and any interpolation or extrapolation', () => {
  const changed = structuredClone(fixture)
  changed.wageLevels.push({
    effectiveFrom: '2025-06-01',
    amount: 2200,
    evidenceStatus: 'inferred',
    sourceIds: ['fim-c3-2024-adjustment'],
  })
  changed.coverage.extrapolation = 'linear'

  assert.throws(
    () => assertValidCcnlFoiSample(changed),
    /wageLevels must contain exactly 2 record/,
  )

  const unsupportedMethod = structuredClone(fixture)
  unsupportedMethod.coverage.extrapolation = 'linear'
  assert.throws(
    () => assertValidCcnlFoiSample(unsupportedMethod),
    /interpolation and extrapolation must both be disabled/,
  )
})
