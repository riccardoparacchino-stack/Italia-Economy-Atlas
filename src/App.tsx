import { ChartPreview } from './components/ChartPreview'

function App() {
  return (
    <main className="page-shell">
      <header className="page-header">
        <p className="eyebrow">Open economic data</p>
        <h1>Italia Economy Atlas</h1>
        <p className="lede">
          A lightweight foundation for visualising Italian economic indicators.
        </p>
      </header>
      <ChartPreview />
    </main>
  )
}

export default App

