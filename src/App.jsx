import { useState } from 'react'
import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Accomplishments from './components/Accomplishments'
import Contact from './components/Contact'
import CustomCursor from './components/CustomCursor'
import Terminal from './components/Terminal'
import { ArrowUpIcon, TerminalIcon } from './components/Icons'
import { profile } from './data/portfolio'
import { useSmoothScroll } from './lib/useSmoothScroll'

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-accent to-accent-2"
    />
  )
}

// round icon button with a pop-up label (footer)
const ICON_BUTTON =
  'group relative rounded-full border border-border p-2.5 text-slate-400 transition-colors hover:border-accent hover:text-accent focus-visible:border-accent focus-visible:text-accent'
const TOOLTIP =
  'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded border border-border bg-surface px-2.5 py-1 whitespace-nowrap text-slate-300 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'

export default function App() {
  useSmoothScroll()
  const [terminalOpen, setTerminalOpen] = useState(false)

  return (
    // reducedMotion="user": Motion drops transform animations for users who ask for less motion
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <CustomCursor />
      <Terminal open={terminalOpen} setOpen={setTerminalOpen} />
      <Navbar onOpenTerminal={() => setTerminalOpen(true)} />
      <main>
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Accomplishments />
        <Contact />
      </main>
      <footer className="border-t border-border py-8 text-center font-mono text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center gap-3 px-6">
          <span>
            Designed & built by {profile.name} · © {new Date().getFullYear()}
          </span>
          <a href="#top" aria-label="Back to top" className={ICON_BUTTON}>
            <ArrowUpIcon />
            <span aria-hidden="true" className={TOOLTIP}>
              back to top
            </span>
          </a>
          {/* mouse/trackpad devices only; the ` key opens it too */}
          <button
            type="button"
            onClick={() => setTerminalOpen(true)}
            aria-label="Open terminal"
            className={`${ICON_BUTTON} hidden pointer-fine:block`}
          >
            <TerminalIcon />
            <span aria-hidden="true" className={TOOLTIP}>
              terminal
            </span>
          </button>
        </div>
      </footer>
    </MotionConfig> 
  )
}
