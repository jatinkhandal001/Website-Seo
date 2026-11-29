import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { education, experience } from '../data'
import { Section } from './ui'

export default function Journey() {
  return (
    <Section id="journey" title="Experience & education" className="journey-section">
      <p className="intro">A timeline of the roles and study behind the work.</p>
      <ol className="timeline">
        {experience.map(item => (
          <li className="timeline-item" key={`${item.company}-${item.role}`}>
            <span className={`timeline-marker ${item.current ? 'current' : ''}`} aria-hidden="true" />
            <div className="timeline-main">
              <div className="timeline-heading">
                <div>
                  <p className="timeline-period">{item.period}{item.location ? ` · ${item.location}` : ''}</p>
                  <h3>{item.role}</h3>
                  <p className="timeline-company">{item.company}</p>
                </div>
                {item.current && <span className="timeline-current">Current</span>}
              </div>
              <p className="timeline-description">{item.description}</p>
              <details className="timeline-details">
                <summary>Role details</summary>
                <ul>{item.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>
              </details>
            </div>
          </li>
        ))}
        <li className="timeline-item education-item">
          <span className="timeline-marker" aria-hidden="true" />
          <div className="timeline-main">
            <p className="timeline-period">{education.years} · Jaipur, India</p>
            <h3>{education.degree}</h3>
            <p className="timeline-company">{education.school}</p>
            <Link className="timeline-link" to="/#about">Certifications &amp; learning <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </li>
      </ol>
    </Section>
  )
}
