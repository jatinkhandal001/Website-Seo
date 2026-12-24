import { useEffect, useRef, useState } from 'react'
import { projects, stack } from '../data'

const stats = [
  { value: projects.length, suffix: '', label: 'Featured projects in my portfolio' },
  { value: stack.length, suffix: '', label: 'Technologies in my full-stack toolkit' },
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
    <section className="stats-band" aria-label="Full-stack highlights">
      <p className="stats-kicker">Full-stack toolkit</p>
      <h2>Projects and tools, end to end.</h2>
      <ul>
        {stats.map(s => (
          <li key={s.label}><strong><Counter value={s.value} suffix={s.suffix} /></strong><span>{s.label}</span></li>
        ))}
      </ul>
    </section>
  )
}
