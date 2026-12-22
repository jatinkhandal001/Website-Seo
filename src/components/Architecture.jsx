import { useState } from 'react'
import { architectureFlows } from '../data'
import { Section } from './ui'

function routeFor(count) {
  const step = 1000 / count
  const centers = Array.from({ length: count }, (_, index) => Math.round(step * index + step / 2))
  return `M ${centers[0]} 120 ${centers.slice(1).map(x => `L ${x} 120`).join(' ')}`
}

export default function Architecture() {
  const [active, setActive] = useState(0)
  const flow = architectureFlows[active]
  const route = routeFor(flow.nodes.length)

  return (
    <Section id="architecture" title="Architecture lab" className="architecture-section">
      <div className="architecture-intro">
        <p className="section-index"><span>04</span> HOW IT CONNECTS</p>
        <p>Real project boundaries, mapped from the interface to the service, data, and outside systems.</p>
      </div>
      <div className="architecture-panel">
        <div className="architecture-heading">
          <div className="architecture-switch" role="group" aria-label="Select an architecture">
            {architectureFlows.map((item, index) => (
              <button
                type="button"
                key={item.id}
                className={index === active ? 'active' : ''}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="architecture-summary">
            <p className="architecture-description" aria-live="polite">{flow.description}</p>
            <a className="architecture-project-link" href={`#project-${flow.id}`}>
              Explore related project <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <div className="architecture-map" key={flow.id}>
          <svg className="architecture-route" viewBox="0 0 1000 240" preserveAspectRatio="none" aria-hidden="true">
            <path id="architecture-route-path" d={route} />
            <circle r="5">
              <animateMotion dur="3.6s" repeatCount="indefinite">
                <mpath href="#architecture-route-path" />
              </animateMotion>
            </circle>
          </svg>
          <div className="architecture-flow" style={{ '--node-count': flow.nodes.length }}>
            {flow.nodes.map((node, index) => (
              <article className="architecture-node" key={node.name} style={{ '--step': index }}>
                <span>{node.type}</span>
                <strong>{node.name}</strong>
                <small>{node.detail}</small>
              </article>
            ))}
          </div>
        </div>
        <p className="architecture-caption"><span>FLOW / {String(active + 1).padStart(2, '0')}</span> <span>Each boundary has a job.</span></p>
      </div>
    </Section>
  )
}
