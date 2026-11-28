function trackPointer(event) {
  if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
  const x = (event.clientX - left) / width
  const y = (event.clientY - top) / height
  event.currentTarget.style.setProperty('--light-x', `${x * 100}%`)
  event.currentTarget.style.setProperty('--light-y', `${y * 100}%`)
  event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 4}deg`)
  event.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 5}deg`)
}

function resetPointer(event) {
  event.currentTarget.style.setProperty('--light-x', '50%')
  event.currentTarget.style.setProperty('--light-y', '50%')
  event.currentTarget.style.setProperty('--tilt-x', '0deg')
  event.currentTarget.style.setProperty('--tilt-y', '0deg')
}

const pointerProps = { onPointerMove: trackPointer, onPointerLeave: resetPointer }

export default function ProjectVisual({ id }) {
  if (id === 'invoice') {
    return (
      <figure className="project-visual project-visual--invoice" aria-label="Invoice processing workflow visual" {...pointerProps}>
        <span className="visual-index">02 — DOCUMENT INTELLIGENCE</span>
        <div className="invoice-stack" aria-hidden="true">
          <div className="invoice-sheet invoice-sheet--back" />
          <div className="invoice-sheet">
            <p className="invoice-sheet-label">GST / TAX INVOICE</p>
            <span className="invoice-rule invoice-rule--wide" />
            <span className="invoice-rule" />
            <span className="invoice-rule invoice-rule--short" />
            <div className="invoice-detection detection-one">FIELD MATCH</div>
            <div className="invoice-detection detection-two">ALIAS FOUND</div>
            <div className="invoice-stamp">V4</div>
          </div>
        </div>
        <div className="extract-route" aria-hidden="true">
          <span>OCR</span><i /><span>MAP</span><i /><span>JSON</span>
        </div>
        <div className="extract-output">
          <span className="output-bracket">{'{'} </span>
          <div><b>structured</b><small>validated output</small></div>
          <span className="output-bracket">{'}'}</span>
        </div>
      </figure>
    )
  }

  if (id === 'truck') {
    return (
      <figure className="project-visual project-visual--truck" aria-label="Truck dispatch route visual" {...pointerProps}>
        <span className="visual-index">01 — LOGISTICS / LIVE ROUTE</span>
        <svg className="route-map" viewBox="0 0 760 470" aria-hidden="true">
          <path className="map-contour" d="M-30 110 C130 70 160 185 300 145S510 40 790 95M-20 360C140 290 225 395 370 320S600 240 790 300M115 -20c50 130-45 195 30 315S120 440 210 500M560 -20c-80 120 40 220-25 310s15 170 0 220" />
          <path className="route-track" d="M110 330 C210 340 190 185 330 210 S470 330 555 235 S610 135 670 115" />
          <path className="route-progress" d="M110 330 C210 340 190 185 330 210 S470 330 555 235 S610 135 670 115" />
          <circle className="route-stop" cx="110" cy="330" r="10" />
          <circle className="route-stop" cx="330" cy="210" r="8" />
          <circle className="route-stop" cx="555" cy="235" r="8" />
          <circle className="route-stop route-stop--end" cx="670" cy="115" r="11" />
          <g className="route-vehicle" transform="translate(405 276)">
            <path d="M-24-11h29v19h-29zM5-5h12l8 9v4H5z" />
            <circle cx="-14" cy="12" r="4" /><circle cx="16" cy="12" r="4" />
          </g>
        </svg>
        <div className="route-label route-label--start"><span>01</span> DEPOT</div>
        <div className="route-label route-label--end"><span>03</span> DELIVERY</div>
        <div className="route-coordinates">DISPATCH / LOAD ASSIGNMENT</div>
      </figure>
    )
  }

  if (id === 'id-card') {
    return (
      <figure className="project-visual project-visual--identity" aria-label="Identity card and QR verification visual" {...pointerProps}>
        <span className="visual-index">04 — IDENTITY / VERIFIED</span>
        <div className="id-card-art">
          <div className="id-card-top"><span>EMPLOYEE ID</span><span>01 / 04</span></div>
          <div className="id-card-person" aria-hidden="true"><span /><i /></div>
          <div className="id-card-info"><b>IDENTITY</b><span>Generated record</span><i /></div>
          <svg className="id-qr" viewBox="0 0 84 84" aria-hidden="true">
            <rect width="84" height="84" fill="none" />
            <path d="M4 4h24v24H4zM10 10v12h12V10zM56 4h24v24H56zM62 10v12h12V10zM4 56h24v24H4zM10 62v12h12V62zM36 4h8v8h-8zM36 20h8v8h-8zM32 36h8v8h-8zM48 32h8v8h-8zM60 36h8v8h-8zM40 48h8v8h-8zM52 52h8v8h-8zM68 48h8v8h-8zM32 64h8v8h-8zM44 68h8v8h-8zM60 64h8v8h-8zM72 72h8v8h-8z" />
          </svg>
          <div className="id-card-footer">SIGNED QR / SERVER-SIDE GENERATION</div>
        </div>
        <div className="id-card-caption">A printable record.<br /><b>A verifiable credential.</b></div>
      </figure>
    )
  }

  return (
    <figure className="project-visual project-visual--mailchimp" aria-label="Mailchimp OAuth integration visual" {...pointerProps}>
      <span className="visual-index">03 — THIRD-PARTY INTEGRATION</span>
      <div className="integration-title">A campaign, <em>connected.</em></div>
      <div className="integration-flow">
        <div className="integration-node integration-node--client"><span>CLIENT</span><b>React</b></div>
        <div className="integration-link"><i /></div>
        <div className="integration-node integration-node--auth"><span>AUTH</span><b>OAuth 2.0</b></div>
        <div className="integration-link"><i /></div>
        <div className="integration-node integration-node--api"><span>SERVICE</span><b>FastAPI</b></div>
        <div className="integration-link"><i /></div>
        <div className="integration-node integration-node--external"><span>EXTERNAL API</span><b>Mailchimp</b></div>
      </div>
      <div className="integration-note"><span>01</span> Credentials stay on the server.</div>
    </figure>
  )
}
