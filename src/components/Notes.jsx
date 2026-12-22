import { notes } from '../data'
import { Link } from 'react-router-dom'
import { Section } from './ui'

export default function Notes() {
  return (
    <Section id="notes" title="Engineering notes" className="notes-section">
      <p className="intro">Problems I ran into while building, written down so I stop solving them twice.</p>
      <ul className="notes">
        {notes.map(n => (
          <li key={n.title}>
            <div className="note-meta"><span>{n.n}</span><span>{n.topic}</span></div>
            <h3><Link to={`/notes/${n.slug}/`}>{n.title}</Link></h3>
            <p>{n.sum}</p>
          </li>
        ))}
      </ul>
    </Section>
  )
}
