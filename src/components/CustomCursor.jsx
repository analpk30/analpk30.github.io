import { useEffect, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

const CLICKABLE = 'a, button, input, textarea, select, label, [role="button"]'

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [hovering, setHovering] = useState(false) // over something clickable
  const reduceMotion = useReducedMotion()

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 350, damping: 30, mass: 0.6 })
  const ringY = useSpring(y, { stiffness: 350, damping: 30, mass: 0.6 })

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    setEnabled(true)
    document.documentElement.classList.add('custom-cursor')

    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setVisible(true)
    }
    const leave = () => setVisible(false)
    const over = (e) => setHovering(Boolean(e.target.closest?.(CLICKABLE)))

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.documentElement.classList.remove('custom-cursor')
    }
  }, [x, y])

  if (!enabled) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] transition-opacity duration-200"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <motion.div
        className={`absolute top-0 left-0 -mt-[18px] -ml-[18px] h-9 w-9 rounded-full border transition-colors ${
          hovering ? 'border-accent bg-accent/10' : 'border-slate-400/70'
        }`}
        animate={{ scale: hovering ? 1.6 : 1 }}
        transition={{ duration: 0.2 }}
        style={{ x: reduceMotion ? x : ringX, y: reduceMotion ? y : ringY }}
      />
      <motion.div
        className="absolute top-0 left-0 -mt-[5px] -ml-[5px] h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgba(52,211,153,0.55)]"
        style={{ x, y }}
      />
    </div>
  )
}
