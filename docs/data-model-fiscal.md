# Proposed Fiscal and Contribution Data Models

Status: **documentation contract only**. There are no tax/contribution rules,
net-pay estimates or fiscal datasets in the application today. See the
[source audit](data-sources.md) and [calculation methodology](calculation-methodology.md).

## Tax bracket and rule records

The model must represent a rule version applicable to a particular tax year,
not just a timeless bracket list. The fields below are a proposal; validate
the exact rule structure and legal sources before implementing.

| Field | Meaning and rule |
|---|---|
| `taxYear` | Income year to which the rule applies, distinct from declaration year. |
| `ruleSetId`, `jurisdiction`, `taxType` | Version identity and tax scope (for example national personal income tax); local surtaxes are separate rule sets. |
| `lowerBound`, `upperBound` | Taxable-income interval in euros, with boundary convention explicit. Open-ended final band is represented explicitly. |
| `marginalRate` | Rate for the covered interval, stored as a decimal or documented percent consistently. |
| `deductionOrCreditRule` | Separate effective-dated provisions/parameters for applicable deductions and credits; do not hide them inside a marginal rate. |
| `validFrom`, `validTo` | Legal effective dates. If tax-year application differs from enactment dates, record the rule's tax-year selection separately. |
| `sourceUrl`, `legalReference`, `retrievedAt`, `reviewStatus` | Official legislation/administrative source and human verification metadata. |

Brackets alone do not fully specify an individual's IRPEF liability. Rules for
deductible social contributions, employee deductions, credits, caps, thresholds
and eligibility can alter the result. MEF's Open Data Dichiarazioni are
published observed declaration statistics, not a source for statutory bracket
rates. Consult and cite the official law/rule for each tax year.

## Contribution-rate records

| Field | Meaning and rule |
|---|---|
| `ruleSetId`, `taxYearOrValidity` | Identifies the applicable period/version. |
| `workerCategory`, `employmentRegime`, `sectorOrFund` | Eligibility dimensions explicitly required by the source rule. Use `unknown/unsupported` rather than broadening a rule. |
| `payer` | Employee or employer; gross-to-net uses only the employee share unless the output explicitly models employer cost. |
| `rate` | Applicable rate and its numeric convention. |
| `contributionBase` | Earnings base definition, including included/excluded components. |
| `minimumBase`, `maximumBase`, `thresholds` | Applicable floors, ceilings and thresholds, if any, with units and period basis. |
| `exemptionsOrAdjustments` | Separate eligibility-specific provisions, not a universal implicit offset. |
| `validFrom`, `validTo`, `sourceUrl`, `legalReference` | Effective interval and official INPS/legal source. |
| `retrievedAt`, `reviewStatus`, `methodologicalNotes` | Version provenance and human approval state. |

INPS contribution rates are not one universal employee percentage. A rate
without category, payer, applicable base, ceiling and exception context is not
sufficient for a net-pay calculation. Store employer contributions separately
from employee deductions.

## Provenance and safe default behavior

- Keep rule sets immutable by effective year/version. A refresh creates a new
  source vintage instead of silently rewriting a prior scenario's parameters.
- Represent unsupported municipalities, worker categories, special regimes or
  legal rules as unsupported; do not silently use zero tax or a fallback rate.
- Validate bracket continuity/overlap and rate bounds, and contribution
  applicability intervals. These checks complement, but do not replace, legal
  review.
- Store source URLs and references at rule-record level, since different
  thresholds and provisions can come from different instruments.
- No personal identifiers or account information are needed; scenario inputs
  should be limited to the attributes needed by supported rules.

## Sources and verified coverage

Checked **1 December 2026**:

- [MEF Open Data Dichiarazioni](https://www1.finanze.gov.it/finanze/analisi_stat/public/index.php?opendata=yes) exposes annual aggregate declaration datasets, with direct CSV/Excel/PDF/RDF downloads. The latest item observed was tax/declaration label `2025 a.i. 2024`, published 23 April 2026. Its earliest year was not established. These data are not personal statutory parameters.
- [INPS statistical observatories](https://www.inps.it/it/it/dati-e-bilanci/osservatori-statistici-e-altre-statistiche.html) describe labour, remuneration, pension and related statistics. [INPS Norme, Atti e Sentenze](https://www.inps.it/it/it/inps-comunica/atti.html) states that its public official acts area includes INPS circulars and messages. This audit did not verify a unified historical contribution-rate table/API or a complete rate-history range. Use year- and category-specific official circulars and applicable legislation, with each selected circular recorded when parameters are curated.
- [Ministry of Economy and Finance](https://www.finanze.gov.it/it/) provides fiscal information and links to statistical/legal services; an exact complete machine-readable historical statutory bracket series was not verified.
- [Gazzetta Ufficiale](https://www.gazzettaufficiale.it/) is the official publication/archive for laws and other acts; [Normattiva](https://www.normattiva.it/) provides consolidated legislation and amendments. Cite the exact act and provisions for each implemented rule version.

MEF declaration statistics are released annually with a lag relative to the
income year. INPS administrative parameters are published as needed and are
category-dependent. Neither source supports a universal automated tax/payroll
calculation without a verified, versioned rule selection.
