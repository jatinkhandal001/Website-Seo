import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { profile, profilePhoto } from '../data'

function AnimatedWord({ text, className }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from(text).map((letter, index) => (
        <span className="hero-char" key={`${letter}-${index}`}>{letter}</span>
      ))}
    </span>
  )
}

export default function Hero() {
  const artworkRef = useRef(null)

  function moveArtwork(event) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    artworkRef.current?.style.setProperty('--tilt-x', `${y * -7}deg`)
    artworkRef.current?.style.setProperty('--tilt-y', `${x * 9}deg`)
    artworkRef.current?.style.setProperty('--shift-x', `${x * 12}px`)
    artworkRef.current?.style.setProperty('--shift-y', `${y * 9}px`)
  }

  function resetArtwork() {
    artworkRef.current?.style.setProperty('--tilt-x', '0deg')
    artworkRef.current?.style.setProperty('--tilt-y', '0deg')
    artworkRef.current?.style.setProperty('--shift-x', '0px')
    artworkRef.current?.style.setProperty('--shift-y', '0px')
  }

  return (
    <header id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-topline">
        <span className="hero-availability"><i /> {profile.availability} <b>Software / systems</b></span>
        <div className="hero-location-group">
          <a className="hero-portfolio-link" href={profile.otherPortfolio} target="_blank" rel="noopener noreferrer" aria-label="Open other portfolio in a new tab" title="Other portfolio">
            <span>Other portfolio</span><ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <span className="hero-location">{profile.location} <b>26° 55′ N / 75° 47′ E</b></span>
        </div>
      </div>
      <div className="hero-composition">
        <div className="hero-wordmark">
          <p className="hero-index"><span>01</span> FULL-STACK &amp; AI ENGINEER</p>
          {profilePhoto && <img className="hero-profile-photo" src={profilePhoto} alt="Jatin Khandal" width="96" height="96" />}
          <h1 id="hero-title" aria-label="Jatin Khandal">
            <AnimatedWord text="Jatin" className="hero-first" />
            <span className="hero-surname" aria-hidden="true">
              <AnimatedWord text="Khandal" className="hero-last-name" />
              <span className="hero-period hero-char">.</span>
            </span>
          </h1>
          <p className="hero-role">I build clear interfaces, reliable APIs, and useful AI workflows.</p>
          <div className="hero-actions">
            <Link className="hero-primary magnetic-button" to="/#work">Explore selected work <ArrowDownRight size={17} aria-hidden="true" /></Link>
            <a className="hero-secondary magnetic-button" href={profile.resume} target="_blank" rel="noopener noreferrer">Resume <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
        </div>
        <div
          className="hero-artwork"
          onPointerMove={moveArtwork}
          onPointerLeave={resetArtwork}
          role="img"
          aria-label="Interactive isometric drawing of connected interface, service, and data layers"
        >
          <div className="hero-artwork-inner" ref={artworkRef}>
            <svg className="hero-system-drawing" viewBox="0 0 640 600" aria-hidden="true">
              <path className="hero-drawing-guide" d="M75 310H565M320 58V538M112 145 530 455M530 145 112 455" />
              <path className="hero-orbit" d="M91 295C137 81 478 74 548 280s-127 281-298 240S65 417 91 295Z" />
              <path className="hero-route" d="M142 379 318 278l174 100M142 379V178l176 100V480M494 378V177L318 278" />
              <path className="hero-route hero-route--fine" d="m142 178 175-101 177 100M318 77v201m0 202 176-102" />
              <path className="hero-route-dash" d="M142 379 318 278l176 100" />
              <g className="hero-cube">
                <path className="hero-face hero-face--left" d="m142 178 176 100v202L142 379z" />
                <path className="hero-face hero-face--right" d="m318 278 176-101v201L318 480z" />
                <path className="hero-face hero-face--top" d="m142 178 176-101 176 100-176 101z" />
              </g>
              <g className="hero-core">
                <circle cx="318" cy="278" r="20" />
                <circle cx="318" cy="278" r="7" />
              </g>
              <g className="hero-system-points">
                <circle cx="142" cy="178" r="6" /><circle cx="494" cy="177" r="6" />
                <circle cx="142" cy="379" r="6" /><circle cx="494" cy="378" r="6" />
                <circle cx="318" cy="480" r="6" /><circle cx="318" cy="77" r="6" />
              </g>
            </svg>
            <span className="art-label art-label--top">INTERFACE <i /> 01</span>
            <span className="art-label art-label--right">API / SERVICES</span>
            <span className="art-label art-label--bottom">DATA <i /> 03</span>
            <span className="art-coordinate">SYSTEM / 001</span>
          </div>
        </div>
      </div>
      <div className="hero-bottomline">
        <p>Jaipur-based engineering student turning real operational problems into practical software.</p>
        <div className="hero-facts" aria-label="Portfolio highlights">
          <span><b>04</b> selected systems</span>
          <span><b>AI + DS</b> degree</span>
          <span><b>2026</b> internship track</span>
        </div>
        <span className="hero-scroll-note">SCROLL TO EXPLORE <i /></span>
      </div>
      <span className="hero-side-note" aria-hidden="true">ENGINEERING / 2026</span>
    </header>
  )
}
