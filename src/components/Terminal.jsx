import { useState } from 'react'
import { ArrowUpRight, CornerDownLeft } from 'lucide-react'
import { architectureFlows, experience, profile, projects, stack } from '../data'
import { Section } from './ui'

const availableCommands = 'help · about · skills · projects · experience · architecture · contact · clear'

function commandResult(command) {
  switch (command) {
    case 'help':
      return [`Available commands: ${availableCommands}`]
    case 'about':
      return [`${profile.name} — ${profile.role}, based in ${profile.location}.`]
    case 'skills':
      return [stack.join(' · ')]
    case 'projects':
      return projects.map(project => `${project.title} — ${project.status === 'dev' ? 'In development' : 'Built'}`)
    case 'experience':
      return experience.map(item => `${item.period} — ${item.role}, ${item.company}`)
    case 'architecture':
      return architectureFlows.map(flow => `${flow.label}: ${flow.nodes.map(node => node.name).join(' -> ')}`)
    case 'contact':
      return [`Email: ${profile.email}`, 'Social links: GitHub · LinkedIn']
    default:
      return [`Unknown command: ${command}. Try "help" to see what works.`]
  }
}

export default function Terminal() {
  const [value, setValue] = useState('')
  const [history, setHistory] = useState([])
  const [commandHistory, setCommandHistory] = useState([])
  const [historyPosition, setHistoryPosition] = useState(null)

  function submit(event) {
    event.preventDefault()
    const command = value.trim().toLowerCase()
    if (!command) return
    setValue('')
    setCommandHistory(current => [...current.slice(-19), command])
    setHistoryPosition(null)

    if (command === 'clear') {
      setHistory([])
      return
    }

    setHistory(current => [...current.slice(-11), { command, output: commandResult(command) }])
  }

  function navigateHistory(event) {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!commandHistory.length) return
      const next = historyPosition === null ? commandHistory.length - 1 : Math.max(0, historyPosition - 1)
      setHistoryPosition(next)
      setValue(commandHistory[next])
    } else if (event.key === 'ArrowDown' && historyPosition !== null) {
      event.preventDefault()
      const next = historyPosition + 1
      if (next >= commandHistory.length) {
        setHistoryPosition(null)
        setValue('')
      } else {
        setHistoryPosition(next)
        setValue(commandHistory[next])
      }
    }
  }

  return (
    <Section id="terminal" title="Portfolio console" className="terminal-section">
      <p className="intro">A small, working command line for exploring the information on this site.</p>
      <div className="terminal">
        <div className="terminal-bar">
          <span className="terminal-dots" aria-hidden="true"><i /><i /><i /></span>
          <span>portfolio console</span>
          <span className="terminal-status">LOCAL DATA ONLY</span>
        </div>
        <div className="terminal-screen" role="log" aria-live="polite">
          <p className="terminal-welcome">Type <code>help</code> to see available commands.</p>
          {history.map((entry, index) => (
            <div className="terminal-entry" key={`${entry.command}-${index}`}>
              <p className="terminal-command"><span>jatin@portfolio&nbsp; $</span> {entry.command}</p>
              {entry.command === 'contact' ? (
                <p className="terminal-output">
                  Email: <a href={`mailto:${profile.email}`}>{profile.email}</a><br />
                  <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={13} aria-hidden="true" /></a>
                  <span className="terminal-separator"> · </span>
                  <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={13} aria-hidden="true" /></a>
                </p>
              ) : (
                <ul className="terminal-output">
                  {entry.output.map(line => <li key={line}>{line}</li>)}
                </ul>
              )}
            </div>
          ))}
        </div>
        <form className="terminal-form" onSubmit={submit}>
          <label htmlFor="terminal-command"><span>jatin@portfolio&nbsp; $</span></label>
          <input
            id="terminal-command"
            value={value}
            onChange={event => { setValue(event.target.value); setHistoryPosition(null) }}
            onKeyDown={navigateHistory}
            aria-label="Enter a portfolio command"
            aria-describedby="terminal-help"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="submit" aria-label="Run command"><CornerDownLeft size={17} aria-hidden="true" /></button>
        </form>
        <p className="terminal-help" id="terminal-help">Commands: {availableCommands} · ↑ / ↓ history</p>
      </div>
    </Section>
  )
}
