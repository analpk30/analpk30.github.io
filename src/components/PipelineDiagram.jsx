import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'motion/react'

const STEP_MS = 900

export default function PipelineDiagram({ stages }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!inView || reduced) return
    const id = setInterval(() => setStep((s) => (s + 1) % (stages.length + 1)), STEP_MS)
    return () => clearInterval(id)
  }, [inView, reduced, stages.length])

  const current = reduced ? stages.length : step // reduced motion: show the finished pipeline
  const centre = (i) => `${((i + 0.5) / stages.length) * 100}%`
  // moving forward glides; the restart snaps back
  const glide = { duration: current === 0 ? 0 : STEP_MS / 1000, ease: 'linear' }

  return (
    <div ref={ref} role="img" aria-label={`Pipeline: ${stages.join(', ')}`} className="relative mt-5">
      {/* connectors, drawn between neighbouring node centres */}
      {stages.slice(1).map((stage, i) => (
        <span
          key={stage}
          className="absolute top-3 h-px -translate-y-1/2 bg-border"
          style={{ left: centre(i), width: `${100 / stages.length}%` }}
        >
          <motion.span
            className="absolute inset-0 origin-left bg-accent"
            initial={false}
            animate={{ scaleX: current > i ? 1 : 0 }}
            transition={glide}
          />
        </span>
      ))}

      {/* travelling dot: leads the filling line into the current stage; drawn before the nodes so it passes behind them */}
      {!reduced && current > 0 && current < stages.length && (
        <motion.span
          key={current}
          className="absolute top-3 -mt-1 -ml-1 h-2 w-2 rounded-full bg-accent shadow-[0_0_8px_2px_rgba(52,211,153,0.7)]"
          initial={{ left: centre(current - 1) }}
          animate={{ left: centre(current) }}
          transition={{ duration: STEP_MS / 1000, ease: 'linear' }}
        />
      )}

      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
        {stages.map((stage, i) => {
          const done = i < current
          const active = i === current
          return (
            <li key={stage} className="flex flex-col items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[11px] transition-colors duration-300 ${
                  done
                    ? 'border-accent bg-accent text-bg'
                    : active
                      ? 'border-accent bg-bg text-accent shadow-[0_0_12px_2px_rgba(52,211,153,0.5)]'
                      : 'border-slate-600 bg-bg text-slate-500'
                }`}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className={`font-mono text-[10px] transition-colors sm:text-xs ${done || active ? 'text-slate-300' : 'text-slate-500'}`}>
                {stage}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
