import { education, certs, learning } from '../data'
import { Section } from './ui'

export default function About() {
  return (
    <Section id="about" title="About & philosophy" className="about-section">
        <p className="big">
          I'm a B.Tech student in AI &amp; Data Science at {education.school.split(',')[0]} ({education.years.replace(' — ', '–')}).
          I enjoy practical engineering: making complex workflows clearer, safer, and easier to maintain.
        </p>
        <div className="philosophy-grid">
          <article><span>01</span><h3>Prefer clear rules</h3><p>Deterministic field mapping keeps invoice extraction predictable and easy to validate.</p></article>
          <article><span>02</span><h3>Keep boundaries safe</h3><p>Server-side OAuth handling keeps authorization details out of the browser.</p></article>
          <article><span>03</span><h3>Build end to end</h3><p>Connect usable interfaces to reliable APIs and data workflows.</p></article>
        </div>
        <div className="cols">
          <div><h3>Learning now</h3><ul>{learning.map(l => <li key={l}>{l}</li>)}</ul></div>
          <div><h3>Certifications</h3><ul>{certs.map(c => <li key={c}>{c}</li>)}</ul></div>
        </div>
    </Section>
  )
}
