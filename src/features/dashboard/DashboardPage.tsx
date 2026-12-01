import type { Indicator } from '../../data/model'
import { IndicatorCard, type DataAvailability } from '../../components/IndicatorCard'

interface DashboardIndicator {
  definition: Indicator
  coverageNote: string
  availability: DataAvailability
  availabilityMessage: string
}

const indicators: DashboardIndicator[] = [
  {
    definition: {
      id: 'gdp-per-capita-real-2020',
      name: 'GDP per capita',
      description: 'Gross domestic product per inhabitant, chain-linked to 2020.',
      unit: 'euro per inhabitant',
      source: 'ISTAT',
      nativeFrequency: 'annual',
    },
    coverageNote:
      'The selected L_2020 series is annual. Its current edition has not been verified.',
    availability: 'unavailable',
    availabilityMessage:
      'No verified GDP observations are included. Source verification must succeed before values are published.',
  },
  {
    definition: {
      id: 'employment-rate-15-64',
      name: 'Employment rate, ages 15–64',
      description:
        'Employment rate for the population aged 15–64; selected national series is seasonally adjusted.',
      unit: 'percent',
      source: 'ISTAT',
      nativeFrequency: 'quarterly',
    },
    coverageNote:
      'National coverage is documented; a regional 15–64 rate has not been verified.',
    availability: 'unavailable',
    availabilityMessage:
      'No normalized employment observations are included in this build.',
  },
  {
    definition: {
      id: 'unemployment-rate-15-64',
      name: 'Unemployment rate, ages 15–64',
      description:
        'Unemployment rate for the population aged 15–64; national and regional source series are distinct.',
      unit: 'percent',
      source: 'ISTAT',
      nativeFrequency: 'quarterly',
    },
    coverageNote:
      'The national series is seasonally adjusted; the regional series is not. They are not combined.',
    availability: 'unavailable',
    availabilityMessage:
      'No normalized unemployment observations are included in this build.',
  },
]

export function DashboardPage() {
  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">Official data · transparent limitations</p>
        <h1>Italia Economy Atlas</h1>
        <p className="lede">
          Explore Italian economic indicators with their source, frequency, and
          coverage clearly stated.
        </p>
      </header>

      <section className="dashboard-section" aria-labelledby="indicators-heading">
        <div className="dashboard-section__intro">
          <div>
            <p className="eyebrow">MVP indicators</p>
            <h2 id="indicators-heading">Data status</h2>
          </div>
          <p>
            This dashboard foundation contains no production observations.
            Values will appear only after source verification and normalization.
          </p>
        </div>

        <div className="indicator-grid">
          {indicators.map((item) => (
            <IndicatorCard
              key={item.definition.id}
              indicator={item.definition}
              coverageNote={item.coverageNote}
              availability={item.availability}
              availabilityMessage={item.availabilityMessage}
            />
          ))}
        </div>
      </section>
    </main>
  )
}
