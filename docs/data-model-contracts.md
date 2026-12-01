# Proposed CCNL and Wage Data Models

Status: **proposed application model**. A narrow, manually curated fixture at
[`public/data/ccnl-foi-sample.json`](../public/data/ccnl-foi-sample.json) and
its standalone validator cover the sample below; they do not represent a
production wage feed or application types. CNEL archive data are not currently
retrieved. The source audit is in
[Data Sources](data-sources.md); the staged implementation plan is in the
[roadmap](../roadmap.md).

## Source boundary

The CNEL National Archive is the official source for archived collective
agreements. Its historical CCNL workbook lists the metalworking agreement
family under source code `C011`, but does not identify the exact CNEL record
for the 5 February 2021 version or provide a dated wage-level series. A source
agreement is a legal document, not a normalized wage series. The archive
access check did not verify an API, a bulk structured wage export, complete
historical coverage, or consistent machine-readable wage tables. An
implementation must not promise a full archive or automate extraction until
those items are verified.

Use two related records so a contract amendment and a wage schedule remain
separately traceable. These are conceptual schemas; field names/types are
proposals, not current TypeScript interfaces.

## Contract version record

| Field | Meaning and rule |
|---|---|
| `contractCode` | CNEL archive code, preserved exactly as published. |
| `versionId` | Stable local identity for one agreement/version; never substitute for the CNEL code. |
| `title`, `sector`, `signatoryParties` | Source labels/parties; retain original spelling and source URL. |
| `agreementType` | National agreement, renewal, amendment or other source-defined type; do not infer when unspecified. |
| `signedOn` | Signing date if explicitly present. |
| `effectiveFrom`, `effectiveTo` | Contract validity dates as stated by the agreement; open-ended validity is represented explicitly, not guessed. |
| `status` | Source-published status, if available; not inferred from expiry alone. |
| `sourceUrl`, `sourceDocumentId` | Direct archive record and document reference. Preserve source format and retrieval timestamp. |
| `retrievedAt`, `reviewStatus`, `methodologicalNotes` | Retrieval provenance and manual extraction/review state; distinguish unreviewed extraction from verified data. |

An agreement can establish conditions whose dates differ by clause. A contract
version's general validity interval must not be mistaken for every wage-table
step's own effective interval.

## Wage-level record

| Field | Meaning and rule |
|---|---|
| `contractCode`, `versionId` | Foreign keys to the exact agreement version. |
| `classificationCode`, `classificationLabel` | Level/category as stated by the source. Preserve the published code and label; crosswalks are separate and versioned. |
| `amount`, `currency`, `payPeriod` | Numeric gross amount and explicit currency/pay period (for example monthly or annual); do not infer an annual amount by multiplying without the contract's pay schedule. |
| `wageComponent` | Source-defined component such as minimum/tabellare, contingency allowance, or another named element. Never silently sum unlike or overlapping components. |
| `effectiveFrom`, `effectiveTo` | Dates specific to this wage step/table; a later increase can be represented as a new record. |
| `fullTimeBasis`, `hoursPerWeek` | Include only if stated and verified. Part-time conversion requires an explicit rule. |
| `sourcePage`, `sourceTable`, `sourceUrl` | Exact source locator, including page/table or archive document. |
| `extractionMethod`, `reviewedByOrStatus`, `retrievedAt` | Provenance, parser/manual method, quality-review status and timestamp. |

Uniqueness should be checked on the combination of contract version,
classification, component, pay period and effective start, not on the
classification alone. Keep each wage component as published. Represent
retroactive adjustments, one-off amounts, 13th/14th-month pay and allowances
as distinct provisions when the source explicitly states them; otherwise mark
them unsupported. A missing table cell is not zero.

## First verified source sample

The sample in [Data Sources](data-sources.md) supports two dated C3
contractual minimum levels and the intervening adjustment. It does not
describe actual salaries.

| Field | Verified sample |
|---|---|
| Agreement family | Federmeccanica–Assistal metalworking industry CCNL; CNEL lists code `C011` for the agreement family. |
| Agreement version | CCNL dated 5 February 2021, as identified by Federmeccanica. Its exact CNEL version/document identifier remains unverified. |
| Classification | `C3`, former level 5. |
| Minimum from `2023-06-01` | `1993.04 EUR` gross per month, published in the FIM-CISL [June 2023 table page](https://www.fim-cisl.it/2023/06/07/ccnl-metalmeccanici-federmeccanica-assistal-aumenti-giugno-2023/) and its [table PDF](https://www.fim-cisl.it/wp-content/uploads/2023/06/Flyer-A4-ridotto-aumenti-Giugno-2023-Fim-Cisl-1-1.pdf). |
| Adjustment from `2024-06-01` | `+137.52 EUR` per month to the tabular minimum, reported by the FIM-CISL [joint signatories' release](https://www.fim-cisl.it/2024/06/07/federmeccanica-assistal-13752-di-aumento-per-i-lavoratori-dellindustria-metalmeccanica/). The release identifies the increase as 6.9% based on IPCA-NEI. |
| Minimum from `2024-06-01` | `2130.56 EUR` gross per month, derived as `1993.04 + 137.52`. Preserve both source references and this arithmetic in provenance; the 2024 release reports the increase rather than printing a full revised table. |
| Not established | Complete historical wage tables for all classifications, the exact CNEL record for the 2021 version, and any individual worker's actual pay. |

The June 2023 and June 2024 amounts are `Wage-level record` candidates for
the stated C3 tabular-minimum component and effective dates. The `137.52`
increase is a distinct change event, not an additional wage-level row. For
the derived June 2024 level, retain all source URLs, the source dates and the
addition in `methodologicalNotes`; do not present it as a directly transcribed
2024 table cell. The 6.9% increase was based on IPCA-NEI, not the FOI series
used for the separate purchasing-power comparison.

## Coverage and relationship rules

- CNEL's archive entry and the actual agreement/document are the authority;
  the code alone does not prove a specific agreement version, classification
  or wage value.
- Do not claim a minimum is the average, median or actual earnings of workers
  under that agreement.
- Agreement identifiers and classification schemes can change. Maintain
  explicit, source-backed crosswalks; never join solely on similar names.
- Resolve overlapping/retroactive effective dates by contract interpretation
  with recorded notes, not an automated precedence guess.
- The contractual minimum describes a gross contractual benchmark. Individual
  gross pay may differ; modeled net pay further depends on fiscal and
  contribution parameters in [the fiscal model](data-model-fiscal.md).
- Keep a minimum-level observation separate from its adjustment event. A
  computed level must retain the source rows and arithmetic that produced it.
- Until an official structured feed, stable record identifiers, archive
  coverage and terms are confirmed, hand-reviewed document curation is the
  realistic first phase.
