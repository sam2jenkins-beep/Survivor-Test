import { useEffect, useRef } from 'react'

// A magnified patch of a thinning zone: scalp showing between sparse hair, drawn
// in the chosen hair and scalp colours so the contrast effect is visible, not
// just numeric. The more hair colour differs from scalp, the more the gaps pop.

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

export default function ColorPatch({ hair, scalp }: { hair: string; scalp: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = 300
    const H = 150
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.fillStyle = scalp
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 12)
    ctx.fill()
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(0, 0, W, H, 12)
    ctx.clip()

    // ~55% coverage: a thinning zone where scalp reads through the gaps.
    const rnd = mulberry32(0x9a1c)
    ctx.lineCap = 'round'
    const N = 1300
    for (let i = 0; i < N; i++) {
      const x = rnd() * W
      const y = rnd() * H
      if (rnd() > 0.55) continue
      ctx.strokeStyle = hair
      ctx.globalAlpha = 0.75 + rnd() * 0.25
      ctx.lineWidth = 1.5 + rnd() * 0.6
      const len = 4 + rnd() * 3
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + (rnd() - 0.5) * 2, y - len)
      ctx.stroke()
    }
    ctx.restore()
    ctx.globalAlpha = 1
  }, [hair, scalp])

  return (
    <canvas
      ref={ref}
      className="h-[150px] w-full rounded-xl"
      role="img"
      aria-label="Magnified patch of a thinning zone rendered in the chosen hair and scalp colours"
    />
  )
}
