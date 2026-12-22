import { profile } from '../data'

export default function CtaBand() {
  return (
    <section className="cta-band" aria-labelledby="cta-title">
      <h2 id="cta-title">Start a project together.</h2>
      <p>Open to internships, full-time roles and focused freelance builds.</p>
      <a className="cta-button" href={`mailto:${profile.email}`}>Get in touch <span aria-hidden="true">→</span></a>
    </section>
  )
}
