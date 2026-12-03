import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import Section from './Section'
import { experience } from '../data/portfolio'

// scroll position (75% down the viewport) that the green line and the dots follow
const OFFSET = ['start 75%', 'end 75%']

function TimelineItem({ children }) {
  const ref = useRef(null)
  const [lit, setLit] = useState(false)
  const { scrollYProgress } = useScroll({ target: ref, offset: OFFSET })
  useMotionValueEvent(scrollYProgress, 'change', (v) => setLit(v > 0))

  return (
    <li ref={ref} className="mb-10 ml-6 last:mb-0">
      <span
        className={`absolute -left-[7px] mt-1.5 h-3.5 w-3.5 rounded-full border-2 transition-[background-color,border-color,box-shadow] duration-300 ${
          lit ? 'border-accent bg-accent shadow-[0_0_12px_2px_rgba(52,211,153,0.6)]' : 'border-slate-600 bg-bg'
        }`}
      />
      {children}
    </li>
  )
}

export default function Experience() {
  const listRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: OFFSET })

  return (
    <Section id="experience" index="03" title="Experience & Education">
      <ol ref={listRef} className="relative ml-2 border-l border-border">
        <motion.span
          aria-hidden="true"
          className="absolute top-0 -left-[1.5px] h-full w-0.5 origin-top bg-accent"
          style={{ scaleY: scrollYProgress }}
        />
        {experience.map((job) => (
          <TimelineItem key={job.title + job.org}>
            <p className="font-mono text-xs text-slate-500">{job.period}</p>
            <h3 className="mt-1 text-lg font-semibold text-white">
              {job.title} <span className="text-accent">@ {job.org}</span>
            </h3>
            {job.points.length > 0 && (
            <ul className="mt-3 space-y-2">
              {job.points.map((pt) => (
                <li key={pt} className="flex gap-3 text-slate-400">
                  <span className="mt-0.5 font-mono text-accent">▹</span>
                  {pt}
                </li>
              ))}
            </ul>
            )}
            {job.coursework && (
              <div className="mt-3">
                <p className="font-mono text-xs text-slate-500">Relevant coursework</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {job.coursework.map((c) => (
                    <span key={c} className="rounded border border-border bg-surface/60 px-3 py-1 font-mono text-xs text-slate-300 transition-[border-color,transform] duration-200 motion-safe:hover:-translate-y-0.5 hover:border-accent/60">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </TimelineItem>
        ))}
      </ol>
    </Section>
  )
}
