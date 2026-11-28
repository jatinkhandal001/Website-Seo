import { notes } from '../data'
import { Section } from './ui'

export default function Notes() {
  return (
    <Section id="notes" title="Engineering notes" className="notes-section">
      <p className="intro">Problems I ran into while building, written down so I stop solving them twice.</p>
      <ul className="notes">
        {notes.map(n => <li key={n.title}><h3>{n.title}</h3><p>{n.sum}</p></li>)}
      </ul>
    </Section>
  )
}
