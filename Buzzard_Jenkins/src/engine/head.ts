// Head geometry + follicle field for the canvas density renderer.
//
// Projection: near-front view. The hair-bearing region is a HORSESHOE: it sweeps
// down the temporal sides to ear level and is bounded across the top by the
// frontal hairline. That shape is the whole point: dense sides frame the top, so
// when the crown thins you get the "ring of fire". Zones are assigned to
// follicles by 2D position. Positions are generated once from a seeded PRNG so
// the field is stable and only its per-zone appearance animates.

import type { ZoneName } from './contrast'

export const VIEW = { w: 320, h: 380 }

// Cranium ellipse (the skull). Hair sits inside it, above the hairline boundary.
export const SKULL = { cx: 160, cy: 176, rx: 122, ry: 152 }

// Growth directions per zone (radians), for orienting hair strokes. Matches
// playbook step 3: top front->back, sides bottom->up, back up. Kept subtle so
// buzzed hair reads as a stubble field, not spikes.
const ZONE_ANGLE: Record<ZoneName, number> = {
  frontal: -Math.PI / 2,
  midScalp: -Math.PI / 2,
  crown: -Math.PI / 2,
  temporalLeft: -Math.PI / 2 - 0.35,
  temporalRight: -Math.PI / 2 + 0.35,
  occipital: -Math.PI / 2,
  nape: -Math.PI / 2,
}

export interface Follicle {
  x: number
  y: number
  zone: ZoneName
  angle: number
  lenJitter: number
  seed: number
}

// Front boundary of the hair. Higher y = lower on the head. Center forehead sits
// high (~150); the sides sweep DOWN toward the ears so temporal hair frames the
// face. U-shaped: low y at center, high y at the sides.
export function hairBoundaryY(x: number): number {
  const dx = (x - SKULL.cx) / SKULL.rx // -1..1
  const base = 150 + 80 * dx * dx // center 150, sides ~230 (down to ear level)
  // Gentle low-frequency irregularity so the front hairline reads as a real,
  // slightly uneven edge rather than a hard mechanical arc. Deterministic in x,
  // amplitude ~5px so zones and the contrast score are unaffected.
  const ripple = 3.5 * Math.sin(x * 0.19) + 2 * Math.sin(x * 0.41 + 0.8)
  return base + ripple
}

export function inSkull(x: number, y: number): boolean {
  const nx = (x - SKULL.cx) / SKULL.rx
  const ny = (y - SKULL.cy) / SKULL.ry
  return nx * nx + ny * ny <= 1
}

function inScalp(x: number, y: number): boolean {
  return inSkull(x, y) && y <= hairBoundaryY(x)
}

function zoneAt(x: number, y: number): ZoneName {
  const dx = x - SKULL.cx
  // Outer bands (the horseshoe arms) are temporal sides, full height.
  if (dx < -70) return 'temporalLeft'
  if (dx > 70) return 'temporalRight'
  // Central island, split by height: crown (vertex) thins worst, then mid, then
  // the frontal band just above the hairline.
  if (y < 72) return 'crown'
  if (y < 116) return 'midScalp'
  return 'frontal'
}

// Mulberry32 seeded PRNG — stable, tiny, no dependency.
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let cached: Follicle[] | null = null

export function follicleField(count = 5600): Follicle[] {
  if (cached && cached.length === count) return cached
  const rnd = mulberry32(0x5eed)
  const out: Follicle[] = []
  let guard = 0
  while (out.length < count && guard < count * 60) {
    guard++
    const x = rnd() * VIEW.w
    const y = 18 + rnd() * 220 // hair-bearing band
    if (!inScalp(x, y)) continue
    const zone = zoneAt(x, y)
    out.push({
      x,
      y,
      zone,
      angle: ZONE_ANGLE[zone] + (rnd() - 0.5) * 0.4,
      lenJitter: 0.82 + rnd() * 0.36,
      seed: rnd(),
    })
  }
  cached = out
  return out
}
