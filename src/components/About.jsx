import { profile, education, certs, learning } from '../data'
import { Section } from './ui'

export default function About() {
  return (
    <Section id="about" title="About & philosophy" className="about-section">
        <p className="big">
          B.Tech in AI &amp; Data Science at {education.school.split(',')[0]}, graduating {education.years.split(' — ')[1]}.
          I work across the stack to make complex workflows easier to understand, use, and maintain.
        </p>
        <p className="intro">I am {profile.name}, also online as <strong>{profile.handle}</strong> on <a href={profile.github} rel="me noopener noreferrer">GitHub</a> and <a href={profile.linkedin} rel="me noopener noreferrer">LinkedIn</a>, a {profile.role.toLowerCase()} based in {profile.location}.</p>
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
