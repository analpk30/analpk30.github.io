import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EASE } from './Section'
import { profile, projects } from '../data/portfolio'

const COMMANDS = {
  help: {
    about: 'list commands',
    run: () => Object.entries(COMMANDS).map(([name, c]) => `${name.padEnd(10)}${c.about}`),
  },
  projects: {
    about: 'show my projects',
    run: () => projects.map((p) => `• ${p.title}${p.status ? ` (${p.status})` : ''}`),
  },
  resume: {
    about: 'open my resume',
    run: () => {
      window.open(profile.resumeUrl, '_blank', 'noopener')
      return ['opening resume in a new tab…']
    },
  },
  clear: { about: 'clear the screen', run: () => [] },
}

const WELCOME = [{ output: ['Welcome! Type "help" to see the commands.'] }]

export default function Terminal() {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('')
  const [history, setHistory] = useState(WELCOME)
  const inputRef = useRef(null)
  const logRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') return setOpen(false)
      // leave the key alone while someone is typing (contact form)
      if (e.key !== '`' || e.ctrlKey || e.metaKey || e.target.closest?.('input, textarea')) return
      e.preventDefault()
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // focus the prompt on open; hand focus back on close
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    inputRef.current?.focus({ preventScroll: true })
    return () => previous?.focus?.({ preventScroll: true })
  }, [open])

  // keep the newest output in view
  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [history, open])

  const onSubmit = (e) => {
    e.preventDefault()
    const input = value.trim().toLowerCase()
    setValue('')
    if (input === 'clear') return setHistory([])
    const command = Object.hasOwn(COMMANDS, input) ? COMMANDS[input] : null
    const output = !input ? [] : command ? command.run() : [`command not found: ${input}. Try "help".`]
    setHistory((h) => [...h, { input, output }])
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Terminal"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ duration: 0.35, ease: EASE }}
          onClick={() => inputRef.current?.focus({ preventScroll: true })}
          data-lenis-prevent // the wheel scrolls the terminal, not the page
          // below the custom cursor (z-100), above the navbar (z-50)
          className="fixed inset-x-0 bottom-0 z-[70] flex h-[34vh] min-h-56 flex-col border-t border-accent/60 bg-bg/95 font-mono text-sm backdrop-blur"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-2 text-xs text-slate-500">
            <span>visitor@portfolio · esc to close</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close terminal" className="px-2 text-base hover:text-accent">
              ×
            </button>
          </div>

          <div ref={logRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
            <div aria-live="polite">
              {history.map((entry, i) => (
                <div key={i} className="mb-2">
                  {entry.input !== undefined && (
                    <p className="text-slate-200">
                      <span className="text-accent">$</span> {entry.input}
                    </p>
                  )}
                  {entry.output.map((line, j) => (
                    <p key={j} className="whitespace-pre-wrap text-slate-400">
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <form onSubmit={onSubmit} className="flex gap-2">
              <span className="text-accent">$</span>
              <input
                ref={inputRef}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                aria-label="Terminal command"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="flex-1 bg-transparent text-slate-200 caret-accent outline-none"
              />
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
