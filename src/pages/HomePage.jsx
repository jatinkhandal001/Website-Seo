import { useEffect } from 'react'
import { profile } from '../data'
import HeroSection from '../sections/HeroSection'
import WorkSection from '../sections/WorkSection'
import AboutSection from '../sections/AboutSection'
import TechSection from '../sections/TechSection'
import ContactSection from '../sections/ContactSection'
import Architecture from '../components/Architecture'
import Notes from '../components/Notes'
import Faq from '../components/Faq'
import StatsBand from '../components/StatsBand'
import CtaBand from '../components/CtaBand'
import Terminal from '../components/Terminal'
import FeaturedSection from '../sections/FeaturedSection'
import { applyPageMetadata, getPageMetadata } from '../seo'
import { site } from '../site'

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
      {/* One article around the whole page: content extractors read the first <article>. */}
      <article>
      <HeroSection />
      <StatsBand />
      <WorkSection />
      <FeaturedSection />
      <AboutSection />
      <TechSection />
      <Architecture />
      <Notes />
      <Faq />
      <Terminal />
      <ContactSection />
      <CtaBand />
      </article>
      <footer className="foot">
        <div className="foot-cols">
          <div><strong>{profile.name}</strong><p>{profile.role} · {profile.location}</p></div>
          <nav aria-label="Footer sections"><h3>Explore</h3><a href="/#about">About</a><a href="/#work">Selected work</a><a href="/#contact">Contact</a></nav>
          <nav aria-label="Footer links"><h3>Connect</h3><a href={profile.github} rel="me noopener noreferrer">GitHub</a><a href={profile.linkedin} rel="me noopener noreferrer">LinkedIn</a><a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a></nav>
        </div>
        <div className="foot-legal"><span>© {new Date().getFullYear()} {profile.name} ({profile.handle})</span><span>Last updated <time dateTime={site.updated}>{site.updated}</time></span><span>Built with React, Vite &amp; GSAP</span></div>
      </footer>
    </>
  )
}
