import { useState } from 'react'
import { profile } from '../data'
import { Section } from './ui'

const API = import.meta.env.VITE_API_URL

export default function Contact() {
  const [state, setState] = useState('idle')
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    if (fd.get('website')) return // honeypot
    const body = { name: fd.get('name'), email: fd.get('email'), message: fd.get('message') }
    if (!API) {
      setState('fallback')
      window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent('Portfolio enquiry from ' + body.name)}&body=${encodeURIComponent(`Name: ${body.name}\nEmail: ${body.email}\n\n${body.message}`)}`
      return
    }
    setState('sending')
    try {
      const r = await fetch(`${API}/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      if (!r.ok) throw new Error(`Contact request failed with status ${r.status}.`)
      form.reset()
      setState('ok')
    } catch (error) {
      console.error('Unable to submit the contact form.', error)
      setState('error')
    }
  }
  return (
    <Section id="contact" title="Contact" className="contact-section">
      <p className="big">I'm looking for internships and small projects. If you have a problem that needs a developer, write to me.</p>
      <div className="cols">
        <address>
          <p><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
          <p><a href={profile.github} rel="me noopener">GitHub: {profile.handle}</a></p>
          <p><a href={profile.linkedin} rel="me noopener">LinkedIn: {profile.handle}</a></p>
          <p className="mute">{profile.location}</p>
        </address>
        <form onSubmit={submit}>
          <label>Name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label>Message<textarea name="message" rows="5" required /></label>
          <input name="website" tabIndex="-1" autoComplete="off" className="hp" aria-hidden="true" />
          <button className="btn magnetic-button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send message'}</button>
          <p role="status" aria-live="polite" className="mute">
            {state === 'ok' && 'Sent. I will reply soon.'}
            {state === 'fallback' && <>Your email app should open. If it doesn’t, <a href={`mailto:${profile.email}`}>email me directly</a>.</>}
            {state === 'error' && <>Could not send. <a href={`mailto:${profile.email}`}>Email me directly</a>.</>}
          </p>
        </form>
      </div>
    </Section>
  )
}
