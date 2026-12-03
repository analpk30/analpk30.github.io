import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { EASE } from './Section'

const links = [
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#experience', label: 'Experience' },
  { href: '#projects', label: 'Projects' },
  { href: '#accomplishments', label: 'Achievements' },
  { href: '#contact', label: 'Contact' },
]

// the section being read: the last one whose top has passed 40% of the viewport ('' while in the hero)
function currentSection() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
  if (atBottom) return links[links.length - 1].href
  const line = window.innerHeight * 0.4
  const passed = links.filter((l) => document.querySelector(l.href)?.getBoundingClientRect().top <= line)
  return passed.at(-1)?.href ?? ''
}

export default function Navbar({ onOpenTerminal }) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [active, setActive] = useState('')
  const { scrollY } = useScroll()

  // hide while scrolling down, reveal on any scroll up
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 10)
    setHidden(y > 160 && y > prev && !open)
    setActive(currentSection())
  })

  // the page may load already scrolled (refresh, #anchor link)
  useEffect(() => setActive(currentSection()), [])

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: hidden ? -80 : 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: EASE }}
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-border bg-bg/85 backdrop-blur' : ''
      }`}
    >
      {/* links centred in the bar (Apple-style); on mobile only the menu toggle, at the right */}
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-end px-6 md:justify-center">
        <motion.ul
          className="hidden items-center gap-6 font-mono text-[15px] md:flex lg:gap-11"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }}
        >
          {links.map((l) => (
            <motion.li key={l.href} variants={{ hidden: { opacity: 0, y: -10 }, show: { opacity: 1, y: 0 } }}>
              <a
                href={l.href}
                aria-current={active === l.href ? 'location' : undefined}
                className={`group relative transition-colors hover:text-accent ${active === l.href ? 'text-accent' : 'text-slate-400'}`}
              >
                {l.label}
                <span
                  className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-accent transition-transform duration-300 group-hover:scale-x-100 ${
                    active === l.href ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            </motion.li>
          ))}
          {/* opens the terminal window; mouse/trackpad devices only, like the footer icon */}
          <motion.li variants={{ hidden: { opacity: 0, y: -10 }, show: { opacity: 1, y: 0 } }} className="hidden pointer-fine:block">
            <button type="button" onClick={onOpenTerminal} className="group relative text-slate-400 transition-colors hover:text-accent">
              Terminal
              <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
            </button>
          </motion.li>
        </motion.ul>

        <motion.button
          whileTap={{ scale: 0.92 }}
          className="font-mono text-sm text-accent md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? '[close]' : '[menu]'}
        </motion.button>
      </nav>

      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            key="mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden border-t border-border px-6 font-mono text-sm md:hidden"
          >
            {links.map((l) => (
              <li key={l.href} className="first:pt-3 last:pb-4">
                <a href={l.href} onClick={() => setOpen(false)} className={`block py-2 hover:text-accent ${active === l.href ? 'text-accent underline underline-offset-4' : 'text-slate-300'}`}>
                  {l.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
