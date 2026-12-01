import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { assertValidF012CooperativeSample } from "./ccnl-f012-validator.mjs"

const fixtureUrl = new URL("../public/data/ccnl-f012-cooperative-sample.json", import.meta.url)
const fixture = JSON.parse(await readFile(fileURLToPath(fixtureUrl), "utf8"))
assertValidF012CooperativeSample(fixture)
process.stdout.write("F012 cooperative sample is valid.\n")
