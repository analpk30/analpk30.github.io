import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EASE } from './Section'
import { findCommand } from '../lib/terminalCommands'

// Easter egg: press ` to open a floating terminal window. Not a real shell: it matches what is
// typed against the commands in lib/terminalCommands.js and prints their lines as plain text.
const WELCOME = [{ id: 0, output: ['Welcome! Type "help" to see the commands.'] }]
const TONES = { ok: 'text-accent', error: 'text-red-400' }

export default function Terminal({ open, setOpen }) {
  const [value, setValue] = useState('')
  const [history, setHistory] = useState(WELCOME)
  const inputRef = useRef(null)
  const logRef = useRef(null)
  const timers = useRef([]) // pending lines of animated commands
  const nextId = useRef(1)

  const cancelTimers = () => timers.current.splice(0).forEach(clearTimeout)
  useEffect(() => cancelTimers, [])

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
  }, [setOpen])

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

  const addEntry = (entry) => {
    const id = nextId.current++
    setHistory((h) => [...h, { id, output: [], ...entry }])
    return id
  }
  const tools = { close: () => setOpen(false), print: (output) => addEntry({ output }) }

  // animated commands: add one line every `delay` ms, then run the follow-up
  const stream = (id, { lines, delay, after }) =>
    lines.forEach((line, i) => {
      timers.current.push(
        setTimeout(() => {
          setHistory((h) => h.map((entry) => (entry.id === id ? { ...entry, output: [...entry.output, line] } : entry)))
          if (i === lines.length - 1) after?.(tools)
        }, delay * (i + 1))
      )
    })

  const onSubmit = (e) => {
    e.preventDefault()
    const input = value.trim().toLowerCase().replace(/\s+/g, ' ')
    setValue('')
    if (input === 'clear') {
      cancelTimers()
      return setHistory([])
    }
    if (!input) return addEntry({ input })
    const command = findCommand(input)
    const result = command ? command.run() : [`command not found: ${input}. Try "help".`]
    if (Array.isArray(result)) return addEntry({ input, output: result })
    stream(addEntry({ input }), result)
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Terminal"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25, ease: EASE }}
          onClick={() => inputRef.current?.focus({ preventScroll: true })}
          data-lenis-prevent // the wheel scrolls the terminal, not the page
          // floating window: fixed size, shrinking only when the screen can't hold it.
          // Below the custom cursor (z-100), above the navbar (z-50).
          className="fixed right-4 bottom-4 z-[70] flex h-[360px] max-h-[calc(100svh-6rem)] w-[440px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-accent/50 bg-bg/80 font-mono text-[13px] shadow-2xl shadow-black/60 backdrop-blur-md sm:right-6 sm:bottom-6"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-2 text-xs text-slate-400">
            <span>visitor@portfolio · esc to close</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close terminal" className="px-2 text-base hover:text-accent">
              ×
            </button>
          </div>

          <div ref={logRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-3">
            <div aria-live="polite">
              {history.map((entry) => (
                <div key={entry.id} className="mb-2">
                  {entry.input !== undefined && (
                    <p className="text-slate-200">
                      <span className="text-accent">$</span> {entry.input}
                    </p>
                  )}
                  {entry.output.map((line, j) => (
                    <p key={j} className={`break-words whitespace-pre-wrap ${TONES[line.tone] ?? 'text-slate-300'}`}>
                      {line.text ?? line}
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
                className="min-w-0 flex-1 bg-transparent text-slate-200 caret-accent outline-none"
              />
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
