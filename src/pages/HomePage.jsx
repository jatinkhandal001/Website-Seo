import { useEffect } from 'react'
import { profile } from '../data'
import HeroSection from '../sections/HeroSection'
import WorkSection from '../sections/WorkSection'
import AboutSection from '../sections/AboutSection'
import TechSection from '../sections/TechSection'
import ContactSection from '../sections/ContactSection'
import Architecture from '../components/Architecture'
import Notes from '../components/Notes'
import Terminal from '../components/Terminal'
import { applyPageMetadata, getPageMetadata } from '../seo'

export default function HomePage() {
  useEffect(() => applyPageMetadata(getPageMetadata('/', window.location.origin)), [])

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' })

    document.querySelectorAll('[data-reveal]').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <HeroSection />
      <WorkSection />
      <AboutSection />
      <TechSection />
      <Architecture />
      <Notes />
      <Terminal />
      <ContactSection />
      <footer className="foot">
        <span>© {new Date().getFullYear()} {profile.name} ({profile.handle})</span>
        <span><a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a><a href={profile.github} rel="me noopener noreferrer">GitHub</a><a href={profile.linkedin} rel="me noopener noreferrer">LinkedIn</a></span>
      </footer>
    </>
  )
}
