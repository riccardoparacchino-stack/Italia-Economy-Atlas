# Proposed CCNL and Wage Data Models

Status: **documentation contract only**. CNEL archive data are not currently
retrieved or represented in application types. The source audit is in
[Data Sources](data-sources.md); the staged implementation plan is in the
[roadmap](../roadmap.md).

## Source boundary

The CNEL National Archive is the official source for archived collective
agreements. A source agreement is a legal document, not a normalized wage
series. The archive access check did not verify an API, a bulk structured
export, complete historical coverage, or consistent machine-readable wage
tables. An implementation must not promise a full archive or automate
extraction until those items are verified.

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

## Coverage and relationship rules

- CNEL's archive entry and the actual agreement/document are the authority;
  the code alone does not prove a specific classification or wage value.
- Do not claim a minimum is the average, median or actual earnings of workers
  under that agreement.
- Agreement identifiers and classification schemes can change. Maintain
  explicit, source-backed crosswalks; never join solely on similar names.
- Resolve overlapping/retroactive effective dates by contract interpretation
  with recorded notes, not an automated precedence guess.
- The contractual minimum describes a gross contractual benchmark. Individual
  gross pay may differ; modeled net pay further depends on fiscal and
  contribution parameters in [the fiscal model](data-model-fiscal.md).
- Until an official structured feed, stable record identifiers, archive
  coverage and terms are confirmed, hand-reviewed document curation is the
  realistic first phase.
