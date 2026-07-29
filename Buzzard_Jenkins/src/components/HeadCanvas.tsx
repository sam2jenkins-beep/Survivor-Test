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
  // A low floor keeps the sparse crown genuinely see-through (the ring of fire).
  return Math.min(1, Math.max(0.05, (apparent - 0.34) / 0.6))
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
    const L = light.current // -1 below .. 0 front .. 1 overhead
    const WARM = '120,80,55' // warm core-shadow tint, reused

    // Grounding contact shadow beneath the neck, so the head sits in space.
    ctx.save()
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.filter = 'blur(6px)'
    ctx.beginPath()
    ctx.ellipse(160, 366, 58, 12, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.filter = 'none'
    ctx.restore()

    // Neck: a tapered cylinder with side shading, widening slightly into shoulders.
    const neckGrad = ctx.createLinearGradient(120, 0, 200, 0)
    neckGrad.addColorStop(0, shade(SCALP, -0.16))
    neckGrad.addColorStop(0.5, shade(SCALP, -0.04))
    neckGrad.addColorStop(1, shade(SCALP, -0.18))
    ctx.fillStyle = neckGrad
    ctx.beginPath()
    ctx.moveTo(132, 298)
    ctx.lineTo(188, 298)
    ctx.lineTo(196, 372)
    ctx.lineTo(124, 372)
    ctx.closePath()
    ctx.fill()

    // Ears: skin ellipse + inner concha shadow so they read as ears, not blobs.
    for (const [ex, sign] of [
      [46, -1],
      [274, 1],
    ] as const) {
      ctx.fillStyle = shade(SCALP, -0.03)
      ctx.beginPath()
      ctx.ellipse(ex, 192, 16, 27, sign * 0.12, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `rgba(${WARM},0.30)`
      ctx.beginPath()
      ctx.ellipse(ex + sign * 2, 195, 7, 15, sign * 0.12, 0, Math.PI * 2)
      ctx.fill()
    }

    // Head: skull ellipse with a volumetric radial gradient (a lit sphere with a
    // terminator), so it reads as a rounded head rather than a flat egg. The
    // light source lifts and centres as the M8 angle goes overhead.
    const gy = 118 - L * 44
    const rg = ctx.createRadialGradient(150, gy, 18, 160, 196, 208)
    rg.addColorStop(0, shade(SCALP, 0.1 + 0.05 * Math.max(0, L)))
    rg.addColorStop(0.45, SCALP)
    rg.addColorStop(0.82, shade(SCALP, -0.07))
    rg.addColorStop(1, shade(SCALP, -0.17))
    ctx.fillStyle = rg
    ctx.beginPath()
    ctx.ellipse(160, 172, 120, 150, 0, 0, Math.PI * 2)
    ctx.fill()

    // Facial form — mannequin, no features. Soft planar shadows only: lateral
    // cheek/jaw core shadows, a jaw taper toward the chin, a faint brow plane
    // break, and a central T-zone highlight. Enough to imply a face; never a
    // caricature.
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(160, 172, 120, 150, 0, 0, Math.PI * 2)
    ctx.clip()

    const cheeks = ctx.createLinearGradient(40, 0, 280, 0)
    cheeks.addColorStop(0, `rgba(${WARM},0.22)`)
    cheeks.addColorStop(0.22, `rgba(${WARM},0)`)
    cheeks.addColorStop(0.78, `rgba(${WARM},0)`)
    cheeks.addColorStop(1, `rgba(${WARM},0.22)`)
    ctx.fillStyle = cheeks
    ctx.fillRect(40, 176, 240, 150)

    const jaw = ctx.createLinearGradient(0, 250, 0, 322)
    jaw.addColorStop(0, `rgba(${WARM},0)`)
    jaw.addColorStop(1, `rgba(${WARM},0.24)`)
    ctx.fillStyle = jaw
    ctx.fillRect(56, 250, 208, 80)

    const brow = ctx.createLinearGradient(0, 152, 0, 202)
    brow.addColorStop(0, `rgba(${WARM},0)`)
    brow.addColorStop(0.5, `rgba(${WARM},0.1)`)
    brow.addColorStop(1, `rgba(${WARM},0)`)
    ctx.fillStyle = brow
    ctx.fillRect(72, 152, 176, 50)

    const tzone = ctx.createLinearGradient(140, 0, 180, 0)
    const tAlpha = 0.05 + 0.04 * Math.max(0, -L) // front/below light lifts the T-zone
    tzone.addColorStop(0, 'rgba(255,251,242,0)')
    tzone.addColorStop(0.5, `rgba(255,251,242,${tAlpha})`)
    tzone.addColorStop(1, 'rgba(255,251,242,0)')
    ctx.fillStyle = tzone
    ctx.fillRect(140, 176, 40, 132)
    ctx.restore()

    // Crown rim light: a thin bright arc along the top edge to separate the head
    // from the near-black ground. Strengthens as light goes overhead.
    ctx.save()
    ctx.lineWidth = 2
    ctx.strokeStyle = `rgba(255,251,242,${0.1 + 0.08 * Math.max(0, L)})`
    ctx.beginPath()
    ctx.ellipse(160, 172, 119, 149, 0, Math.PI * 1.16, Math.PI * 1.84)
    ctx.stroke()
    ctx.restore()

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
    ctx.fillStyle = `rgba(${WARM},0.17)`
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
      // Dense zones read fuller (higher opacity, deeper root tone); sparse zones
      // stay light and airy so the scalp genuinely shows between strands.
      const fill = clamp01((apparent - 0.3) / 0.7)
      const baseAlpha = 0.6 + 0.4 * fill
      const alpha = baseAlpha * gate
      const len = (2.1 + mm * 0.55) * f.lenJitter
      const lw = 1.35 + mm * 0.05
      const tone = 0.85 + f.seed * 0.28
      // Slightly darker at the root end on dense zones adds body without a second
      // stroke: bias the base tone down as fill rises.
      const strokeHex = shade(HAIR, (tone - 1) * 0.4 - fill * 0.06)
      const dx = Math.cos(f.angle) * len
      const dy = Math.sin(f.angle) * len
      ctx.strokeStyle = withAlpha(strokeHex, alpha)
      ctx.lineWidth = lw
      ctx.beginPath()
      ctx.moveTo(f.x, f.y)
      ctx.lineTo(f.x + dx, f.y + dy)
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
