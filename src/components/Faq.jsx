import { faqs } from '../data'
import { Section } from './ui'

export default function Faq() {
  return (
    <Section id="faq" title="About Jatin Khandal" className="faq-section">
      <p className="intro">Quick answers about who I am, what I build and how to reach me.</p>
      <div className="faq-list">
        {faqs.map(({ q, a }) => (
          <details key={q}><summary><h3>{q}</h3></summary><p>{a}</p></details>
        ))}
      </div>
    </Section>
  )
}
