# Proposed Calculation Methodology

Status: **design only**. No calculations are implemented. The future results
must be labeled scenario estimates, not payslips, tax advice, or a measure of
every worker's actual pay. The source audit and unresolved coverage are in
[Data Sources](data-sources.md); model shapes are in the [contract](data-model-contracts.md),
[inflation](data-model-inflation.md) and [fiscal](data-model-fiscal.md) model notes.

## Required scenario inputs

Every net-pay scenario must identify at least:

- A contract code, contract version, classification and gross wage components
  with matching effective dates.
- Tax year and a supported employee/contribution category. The employee-side
  INPS rule, taxable contribution base, caps and exemptions must be known.
- Work fraction/hours and pay-period convention. Use additional monthly
  payments only when the selected agreement explicitly provides them.
- Personal attributes required by the applicable tax-credit/deduction rules.
  If not modeled, show the excluded items and do not imply an individualized
  net amount.
- Included tax scope (national IRPEF and whether regional/municipal
  surcharges, special regimes, credits and deductions are included).
- FOI series, monthly period and base/vintage used for any real-value result.

An unsupported input makes that part of the estimate unavailable; it must not
silently trigger a generic rate, invented wage component or zero tax.

## Gross-to-net scenario

First construct annual gross taxable remuneration from the source wage steps
and explicitly chosen pay schedule. Do not multiply a monthly minimum by 12
unless the scenario states that convention and the selected agreement's
additional payments are handled. Distinguish gross cash paid from the taxable
base, which may have legal inclusions/exclusions.

Apply the selected employee contribution rule to the legally applicable
contribution base, respecting that rule's rate, thresholds, ceiling,
exemptions and period. Let `C` be the employee contribution amount and `G`
the scenario gross remuneration. For a simplified, documented national-tax
scenario, the taxable base may be represented as `B = G - C` only after
verifying that deduction treatment is correct for the chosen category/year.

For progressive brackets with lower/upper bounds `L_i`, `U_i` and marginal
rates `r_i`, compute gross tax as the sum of each taxable slice:

`tax_before_credits = sum(max(0, min(B, U_i) - L_i) * r_i)`

Use explicit boundary conventions and an open-ended last band. Then apply
only the selected, supported deductions/credits and other tax rules. A
scenario net is:

`net = gross cash remuneration - employee contributions - final income tax`

This is a conceptual accounting identity, not a complete Italian payroll
formula. The actual taxable base, IRPEF credits/deductions, additional regional
and municipal taxes, withholding, annual reconciliation, and contract-specific
payments must be verified for the selected year/profile. MEF observed
declaration statistics do not replace those rules. Exclude employer-paid
contributions from employee net; if displayed, report them separately as
employer cost.

## Inflation adjustment and real wage evolution

Use official FOI index **levels** from one consistent series/base (or a
documented official base-linking method). For nominal wage `W_t` in period
`t` and comparison/base period `b`:

`realWage_t_in_base_period = W_t * FOI_b / FOI_t`

To express a starting wage `W_0` in period `t` purchasing-power units, its
inflation-preserving nominal equivalent is:

`indexedWage_t = W_0 * FOI_t / FOI_0`

Real wage growth between two matched periods can also be expressed as:

`realGrowth = (W_t / W_0) / (FOI_t / FOI_0) - 1`

The period-matching convention must be visible: monthly wage against same
month FOI, or annual wage against a clearly defined annual-average FOI. Do not
mix annual average inflation with an endpoint index ratio. Preserve nominal
series beside adjusted values so the transformation is auditable.

## Purchasing-power loss: two different questions

### Contractual-minimum erosion

For a selected CCNL classification, compare the gross minimum at period `t`
with the amount that would preserve the purchasing power of the initial
contractual minimum:

`minimumGap_t = minimum_t - minimum_0 * FOI_t / FOI_0`

The relative erosion against the indexed baseline is:

`minimumErosion_t = 1 - minimum_t / (minimum_0 * FOI_t / FOI_0)`

This is an estimate about the selected contractual gross minimum and FOI
basket, not an individual worker's loss, take-home pay, or total compensation.
Check component scope and effective date at each renewal. A later agreement
may change classification or wage-component definitions; comparisons require
an explicit mapping.

### Individual salary loss and cumulative shortfall

An individual salary-loss estimate requires that person's observed gross or
net salary history. A CCNL minimum is not a substitute. To compare a supported
individual salary sequence, use the same gross/net basis and same FOI periods.
An endpoint real-wage gap is the difference between the observed salary and
the initial salary adjusted by FOI; it is not a cumulative lifetime loss.

Define cumulative shortfall only over a declared set of pay periods `p`, with
an observed salary `S_p` and a specified purchasing-power-preserving
counterfactual `S^*_p`. In base-period euros:

`cumulativeShortfall = sum((S^*_p - S_p) * FOI_b / FOI_p)`

For an initial-salary benchmark, `S^*_p` is that initial salary multiplied by
`FOI_p / FOI_0`; any alternative benchmark (for example a contractual
renewal path) must be labeled. Include positive and negative differences as
signed values unless a separate nonnegative-loss measure is explicitly named.
The sum requires actual/modelled pay-period amounts and an explicit treatment
of bonuses, unpaid periods, working-time changes and additional monthly
payments. With only annual snapshots, report annual shortfalls rather than
inventing monthly totals.

## Assumptions, caveats and validation

- FOI is an aggregate reference index, not an individual's personal
  expenditure basket or a regional cost-of-living index.
- CCNL minima are gross legal/contract benchmarks; they do not represent
  actual pay distribution, bargaining coverage, all wage components or net
  disposable income.
- Gross-to-net depends on legal rules and personal circumstances. Initial
  scope should be a fully specified reference profile; unsupported deductions,
  local surtaxes or regimes must be displayed as excluded, not approximated.
- Source revisions, FOI base changes, contract retroactivity, incomplete
  coverage and tax-year boundaries must be preserved in metadata and surfaced.
- Validate against independently calculated official examples for each tax
  year/profile, and add cases around tax-bracket boundaries, contribution
  caps, contract effective dates, missing months and FOI base changes before
  presenting any scenario as reliable.
