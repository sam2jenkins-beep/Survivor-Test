import { useEffect, useRef } from 'react'
import { apparentDensity, guardToMm } from '../engine/contrast'

// A magnified patch of a LOW-density zone (crown, native density 0.30) cut to a
// given guard. The point of M2: a #4 on a thin crown is see-through; a #1 is not.
// Uses the same coverage model as the head so the swatch and the simulator agree.

const NATIVE = 0.3 // thin crown
const HAIR = '#a07d4e'
const SCALP = '#e7ccb4'

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function SwatchCanvas({ guard }: { guard: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = 120
    const H = 120
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // scalp base
    ctx.fillStyle = SCALP
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 10)
    ctx.fill()
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 10)
    ctx.clip()

    const mm = guardToMm(guard)
    const apparent = apparentDensity(mm, NATIVE)
    const prob = Math.min(1, Math.max(0.08, (apparent - 0.33) / 0.62))
    const rnd = mulberry32(0x1234 + Math.round(guard * 10))
    ctx.lineCap = 'round'
    const N = 560
    for (let i = 0; i < N; i++) {
      const x = rnd() * W
      const y = rnd() * H
      const s = rnd()
      if (s > prob) continue
      const alpha = 0.6 + 0.4 * Math.min(1, Math.max(0, (apparent - 0.3) / 0.7))
      const len = 2 + mm * 0.55 * (0.8 + rnd() * 0.4)
      ctx.strokeStyle = `rgba(150,110,64,${alpha.toFixed(3)})`
      ctx.lineWidth = 1.3 + mm * 0.05
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (rnd() - 0.5) * 1.5, y - len)
      ctx.stroke()
    }
    ctx.restore()
    void HAIR
  }, [guard])

  return (
    <canvas
      ref={ref}
      className="h-[120px] w-[120px]"
      role="img"
      aria-label={`Guard ${guard} on a thin crown: ${
        apparentDensity(guardToMm(guard), NATIVE) < 0.6 ? 'scalp shows through' : 'reads as covered'
      }`}
    />
  )
}
