import { useEffect, useRef } from 'react'
import { ZONES, apparentDensity, type ZoneName } from '../engine/contrast'
import { VIEW, SKULL, follicleField, hairBoundaryY } from '../engine/head'

// The renderer works in millimetres (its natural unit). Callers convert guard
// numbers via guardToMm; M4 passes regrown lengths (start + 0.5mm/week) directly.
interface Props {
  topMm: number
  sideMm: number
  lightAngle?: number // -1 below .. 0 front .. 1 overhead (M8)
  matte?: boolean // M8
  className?: string
  ariaLabel: string
}

const HAIR = '#a07d4e'
const SCALP = '#e7ccb4'
const SCALP_SHADE = '#d8b795'

type ZoneMap = Record<ZoneName, number>

function targetsFor(topMm: number, sideMm: number) {
  const apparent = {} as ZoneMap
  const mm = {} as ZoneMap
  for (const z of ZONES) {
    const g = z.region === 'top' ? topMm : sideMm
    mm[z.name] = g
    apparent[z.name] = apparentDensity(g, z.nativeDensity)
  }
  return { apparent, mm }
}

// Fraction of follicles actually drawn for a zone: low apparent density leaves
// real gaps where scalp shows through (the see-through effect). High density
// draws them all (solid mass).
function drawProb(apparent: number): number {
  // Steep curve so a thin crown clearly shows scalp while dense sides stay solid.
  return Math.min(1, Math.max(0.08, (apparent - 0.33) / 0.62))
}
function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x))
}

export default function HeadCanvas({
  topMm,
  sideMm,
  lightAngle = 0,
  matte = true,
  className,
  ariaLabel,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cur = useRef<{ apparent: ZoneMap; mm: ZoneMap } | null>(null)
  const target = useRef(targetsFor(topMm, sideMm))
  const raf = useRef(0)
  const light = useRef(lightAngle)
  const matteRef = useRef(matte)

  // Update targets when the cut changes.
  useEffect(() => {
    target.current = targetsFor(topMm, sideMm)
    light.current = lightAngle
    matteRef.current = matte
    if (!cur.current) cur.current = { apparent: { ...target.current.apparent }, mm: { ...target.current.mm } }
    startLoop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topMm, sideMm, lightAngle, matte])

  useEffect(() => {
    return () => cancelAnimationFrame(raf.current)
  }, [])

  function startLoop() {
    cancelAnimationFrame(raf.current)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const step = () => {
      const c = cur.current!
      const t = target.current
      let moving = false
      const k = reduce ? 1 : 0.16
      for (const z of ZONES) {
        const da = t.apparent[z.name] - c.apparent[z.name]
        const dm = t.mm[z.name] - c.mm[z.name]
        if (Math.abs(da) > 0.0008 || Math.abs(dm) > 0.01) moving = true
        c.apparent[z.name] += da * k
        c.mm[z.name] += dm * k
      }
      draw()
      if (moving) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }

  function draw() {
    const canvas = canvasRef.current
    const c = cur.current
    if (!canvas || !c) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const cssW = canvas.clientWidth
    const cssH = canvas.clientHeight
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr)
      canvas.height = Math.round(cssH * dpr)
    }
    const scale = (cssW * dpr) / VIEW.w
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, VIEW.w, VIEW.h)

    drawHeadBase(ctx)
    drawFollicles(ctx, c)
    drawShine(ctx)
  }

  // Specular highlight (M8), drawn on top so it reads as glare. Overhead light
  // drives it onto the crown where scalp shows through (worst); front light sits
  // lower and reads even. Shiny scalp tightens and intensifies it; matte diffuses.
  function drawShine(ctx: CanvasRenderingContext2D) {
    const spec = matteRef.current ? 0.07 : 0.4
    if (spec <= 0.001) return
    const hy = 150 - light.current * 92
    const hr = matteRef.current ? 74 : 100
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(160, 172, 120, 150, 0, 0, Math.PI * 2)
    ctx.clip()
    const rg = ctx.createRadialGradient(160, hy, 4, 160, hy, hr)
    rg.addColorStop(0, `rgba(255,251,242,${spec})`)
    rg.addColorStop(1, 'rgba(255,251,242,0)')
    ctx.fillStyle = rg
    ctx.fillRect(40, 20, 240, 320)
    ctx.restore()
  }

  function drawHeadBase(ctx: CanvasRenderingContext2D) {
    // Neck
    ctx.fillStyle = SCALP_SHADE
    ctx.beginPath()
    ctx.roundRect(126, 296, 68, 74, 12)
    ctx.fill()

    // Ears
    ctx.fillStyle = SCALP_SHADE
    for (const ex of [42, 278]) {
      ctx.beginPath()
      ctx.ellipse(ex, 196, 15, 26, 0, 0, Math.PI * 2)
      ctx.fill()
    }

    // Head (egg): skull ellipse with a soft top-lit gradient.
    const g = ctx.createLinearGradient(0, 20, 0, 340)
    const lift = 0.12 + 0.06 * light.current // overhead light brightens the crown
    g.addColorStop(0, shade(SCALP, lift))
    g.addColorStop(0.55, SCALP)
    g.addColorStop(1, shade(SCALP, -0.1))
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(160, 172, 120, 150, 0, 0, Math.PI * 2)
    ctx.fill()


    // Scalp wash across the hair-bearing region: a touch warmer/darker than the
    // face so that where hair is sparse it reads as scalp, not forehead.
    ctx.save()
    ctx.beginPath()
    for (let x = 40; x <= 280; x += 2) {
      const y = hairBoundaryY(x)
      if (x === 40) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.lineTo(280, 20)
    ctx.lineTo(40, 20)
    ctx.closePath()
    ctx.clip()
    ctx.beginPath()
    ctx.ellipse(160, 172, 120, 150, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(150,104,70,0.16)'
    ctx.fill()
    ctx.restore()
  }

  function drawFollicles(ctx: CanvasRenderingContext2D, c: { apparent: ZoneMap; mm: ZoneMap }) {
    const field = follicleField()
    ctx.save()
    // Clip to the skull so strokes never spike past the silhouette.
    ctx.beginPath()
    ctx.ellipse(SKULL.cx, SKULL.cy, SKULL.rx, SKULL.ry, 0, 0, Math.PI * 2)
    ctx.clip()
    ctx.lineCap = 'round'
    for (const f of field) {
      const apparent = c.apparent[f.zone]
      const mm = c.mm[f.zone]
      // Soft gate: strokes near the draw threshold fade rather than pop, so the
      // field breathes smoothly as density interpolates.
      const gate = clamp01((drawProb(apparent) - f.seed) / 0.12)
      if (gate <= 0) continue
      const baseAlpha = 0.62 + 0.38 * clamp01((apparent - 0.3) / 0.7)
      const alpha = baseAlpha * gate
      const len = (2.1 + mm * 0.55) * f.lenJitter
      const lw = 1.4 + mm * 0.05
      const tone = 0.85 + f.seed * 0.28
      ctx.strokeStyle = withAlpha(shade(HAIR, (tone - 1) * 0.4), alpha)
      ctx.lineWidth = lw
      ctx.beginPath()
      ctx.moveTo(f.x, f.y)
      ctx.lineTo(f.x + Math.cos(f.angle) * len, f.y + Math.sin(f.angle) * len)
      ctx.stroke()
    }
    ctx.restore()
  }

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role="img"
      aria-label={ariaLabel}
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  )
}

// --- tiny color helpers (no dependency) --------------------------------------

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function shade(hex: string, amt: number): string {
  const [r, g, b] = hexToRgb(hex)
  const f = (v: number) => Math.round(Math.min(255, Math.max(0, v + amt * 255)))
  return `rgb(${f(r)},${f(g)},${f(b)})`
}
function withAlpha(rgb: string, a: number): string {
  return rgb.replace('rgb(', 'rgba(').replace(')', `,${a.toFixed(3)})`)
}
