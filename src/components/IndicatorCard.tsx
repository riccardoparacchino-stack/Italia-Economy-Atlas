import type { Indicator } from '../data/model'

export type DataAvailability = 'loading' | 'empty' | 'unavailable'

interface IndicatorCardProps {
  indicator: Indicator
  coverageNote: string
  availability: DataAvailability
  availabilityMessage: string
}

const availabilityLabels: Record<DataAvailability, string> = {
  loading: 'Loading data',
  empty: 'No observations',
  unavailable: 'Data unavailable',
}

export function IndicatorCard({
  indicator,
  coverageNote,
  availability,
  availabilityMessage,
}: IndicatorCardProps) {
  const frequency =
    indicator.nativeFrequency === 'annual' ? 'Annual' : 'Quarterly'

  return (
    <article
      className="indicator-card"
      aria-labelledby={`${indicator.id}-heading`}
    >
      <header className="indicator-card__header">
        <p className="eyebrow">{indicator.source}</p>
        <h2 id={`${indicator.id}-heading`}>{indicator.name}</h2>
        <p className="indicator-card__description">{indicator.description}</p>
      </header>

      <dl className="indicator-card__metadata">
        <div>
          <dt>Frequency</dt>
          <dd>{frequency}</dd>
        </div>
        <div>
          <dt>Unit</dt>
          <dd>{indicator.unit}</dd>
        </div>
      </dl>

      <p className="indicator-card__coverage">
        <span>Coverage and caveats</span>
        {coverageNote}
      </p>

      <div
        className={`indicator-status indicator-status--${availability}`}
        role="status"
        aria-live="polite"
      >
        <strong>{availabilityLabels[availability]}</strong>
        <p>{availabilityMessage}</p>
      </div>
    </article>
  )
}
