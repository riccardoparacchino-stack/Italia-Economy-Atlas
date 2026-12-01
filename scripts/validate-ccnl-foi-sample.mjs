// @ts-check

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { assertValidCcnlFoiSample } from './ccnl-foi-validator.mjs'

const fixtureUrl = new URL('../public/data/ccnl-foi-sample.json', import.meta.url)
const fixture = JSON.parse(await readFile(fileURLToPath(fixtureUrl), 'utf8'))
assertValidCcnlFoiSample(fixture)

console.log(
  'Validated CCNL/FOI sample: 2 C3 minimum levels (1 derived), 1 adjustment, and 1 FOI observation.',
)
