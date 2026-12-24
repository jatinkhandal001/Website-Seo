import { useRef, useState } from 'react'

export default function GlassCard({ children, className, tag = 'div' }) {
  const [hovered, setHovered] = useState(false)
  const Ref = useRef(null)

  return (
    <tag
      ref={Ref}
      className={`glass-card ${className}`}
      role="region"
      aria-label="Project card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
      }}
    >
      {children}
    </tag>
  )
}