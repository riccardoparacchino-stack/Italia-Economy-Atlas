import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { assertValidF012CooperativeSample } from "./ccnl-f012-validator.mjs"

const fixtureUrl = new URL("../public/data/ccnl-f012-cooperative-sample.json", import.meta.url)
const fixture = JSON.parse(await readFile(fileURLToPath(fixtureUrl), "utf8"))

test("accepts the manually verified F012 cooperative level-I sample", () => {
  assert.doesNotThrow(() => assertValidF012CooperativeSample(fixture))
})

test("rejects changed source provenance", () => {
  const changed = structuredClone(fixture)
  changed.sources[0].url = "https://example.com/altered.pdf"
  assert.throws(() => assertValidF012CooperativeSample(changed), /unverified source URL/)
})

test("rejects incorrect values or component arithmetic", () => {
  const changed = structuredClone(fixture)
  changed.wageTables[1].monthlyTotalExcludingITA = 1660
  assert.throws(() => assertValidF012CooperativeSample(changed), /incorrect monthlyTotalExcludingITA/)
})

test("rejects additional unsupported history or interpolation", () => {
  const extraDate = structuredClone(fixture)
  extraDate.wageTables.push(structuredClone(extraDate.wageTables[2]))
  assert.throws(() => assertValidF012CooperativeSample(extraDate), /exactly 3 records/)

  const inferred = structuredClone(fixture)
  inferred.coverage.interpolation = "linear"
  assert.throws(() => assertValidF012CooperativeSample(inferred), /interpolation and extrapolation/)
})

test("rejects inclusion of the territorial allowance", () => {
  const changed = structuredClone(fixture)
  changed.contract.territorialAllowanceIncluded = true
  assert.throws(() => assertValidF012CooperativeSample(changed), /actual salary and local ITA/)
})
