import { useEffect, useRef, useState } from 'react'

const stats = [
  { value: 4, suffix: '', label: 'Production-style systems shipped' },
  { value: 3, suffix: '', label: 'Industry internships completed' },
  { value: 10000, suffix: '+', label: 'Records used to tune ML models' },
  { value: 91, suffix: '%', label: 'F1 score reached on classifier' },
]

function Counter({ value, suffix }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(null)

  useEffect(() => {
    const node = ref.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!node || reduced || !('IntersectionObserver' in window)) return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = now => {
        const t = Math.min(1, (now - start) / 1400)
        setShown(Math.round(value * (1 - Math.pow(1 - t, 3))))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    observer.observe(node)
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [value])

  return <span ref={ref}>{(shown ?? value).toLocaleString('en-US')}{suffix}</span>
}

export default function StatsBand() {
  return (
    <section className="stats-band" aria-label="Highlights">
      <p className="stats-kicker">Proven in practice</p>
      <h2>Real systems. Measured results.</h2>
      <ul>
        {stats.map(s => (
          <li key={s.label}><strong><Counter value={s.value} suffix={s.suffix} /></strong><span>{s.label}</span></li>
        ))}
      </ul>
    </section>
  )
}
