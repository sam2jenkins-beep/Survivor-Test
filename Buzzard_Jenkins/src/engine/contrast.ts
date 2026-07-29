// The Contrast Engine — the mathematical heart of the site.
//
// Zero dependencies. Pure functions. Built and verified in isolation before a
// pixel is drawn (see CLAUDE.md build order, Gate 1).
//
// The counterintuitive fact this encodes: on a LOW-density zone, MORE length
// makes the scalp MORE visible (hairs spread apart, light gets through). On a
// HIGH-density zone, more length adds mass. And at SHORT length everything
// converges toward an even stubble read regardless of underlying density —
// which is *why* a uniform buzz erases the ring of fire even though the crown
// is genuinely sparser than the sides. If the sign on the length term is wrong,
// the simulator quietly argues the opposite of the truth and still looks fine.

// --- Guard ladder (from content/playbook.md guard reference table) -----------
// Guard 0 intentionally does not exist: the ladder floors at #0.5. A skin/shave
// state, if ever needed, is a separate explicit toggle, never a slider value.

export const GUARD_MM: Record<string, number> = {
  '0.5': 1.5,
  '1': 3,
  '1.5': 4.5,
  '2': 6,
  '3': 10,
  '4': 13,
  '5': 16,
  '6': 19,
}

export const GUARD_LADDER = [0.5, 1, 1.5, 2, 3, 4, 5, 6] as const

export function guardToMm(guard: number): number {
  const mm = GUARD_MM[String(guard)]
  if (mm === undefined) {
    throw new Error(`No mm mapping for guard ${guard}; valid guards: ${GUARD_LADDER.join(', ')}`)
  }
  return mm
}

// --- Scalp zones (Norwood 3.5 diffuse thinning, from playbook) ---------------

export type ZoneName =
  | 'frontal'
  | 'midScalp'
  | 'crown'
  | 'temporalLeft'
  | 'temporalRight'
  | 'occipital'
  | 'nape'

export interface Zone {
  name: ZoneName
  nativeDensity: number // 0..1
  region: 'top' | 'side' // top/crown group vs side/back group
}

// Densities per HANDOFF §M1: sides/back ~0.95, frontal ~0.55, midScalp ~0.35,
// crown ~0.30.
export const ZONES: Zone[] = [
  { name: 'frontal', nativeDensity: 0.55, region: 'top' },
  { name: 'midScalp', nativeDensity: 0.35, region: 'top' },
  { name: 'crown', nativeDensity: 0.3, region: 'top' },
  { name: 'temporalLeft', nativeDensity: 0.95, region: 'side' },
  { name: 'temporalRight', nativeDensity: 0.95, region: 'side' },
  { name: 'occipital', nativeDensity: 0.95, region: 'side' },
  { name: 'nape', nativeDensity: 0.95, region: 'side' },
]

// --- Model constants (tuned at Gate 1 to hit the preset endpoints) -----------

const MM_MAX = 19 // longest guard, normalizes length to m = mm / MM_MAX
const DENSITY_PIVOT = 0.55 // theta: above = "dense" (gains mass), below = "sparse"
const COVER = 0.9 // stubble-coverage bonus at short length (compresses contrast)
const MASS = 0.35 // mass gained by dense zones at length

// apparentDensity — how DENSE a zone looks, given true density and cut length.
//   short, sparse  -> high  (stubble covers the scalp)
//   short, dense   -> high
//   long,  sparse  -> low   (see-through; this is the ring of fire)
//   long,  dense   -> high  (mass)
// Only (long AND sparse) reads as bare scalp. Everything else looks covered.
// Returned as an index that MAY exceed 1 for dense zones at length ("mass" /
// volume). Rendering clamps to [0,1]; the score uses the raw index so the
// mass term keeps its dynamic range and dense sides never peg flat.
export function apparentDensity(guardMm: number, nativeDensity: number): number {
  const m = guardMm / MM_MAX // normalized length, ~0.08..1
  const coverBonus = COVER * (1 - nativeDensity) * (1 - m)
  const massGain = MASS * Math.max(0, nativeDensity - DENSITY_PIVOT) * m
  return Math.max(0, nativeDensity + coverBonus + massGain)
}

// visualWeight — CLAUDE.md's named quantity. Equal to apparentDensity here; kept
// as its own export so the Gate-1 table reads in the spec's vocabulary.
export function visualWeight(guardMm: number, nativeDensity: number): number {
  return apparentDensity(guardMm, nativeDensity)
}

// coverageFactor — the multiplier such that visualWeight = nativeDensity * coverageFactor.
// DROPS with length when density is low (see-through); RISES with length when high (mass).
export function coverageFactor(guardMm: number, nativeDensity: number): number {
  if (nativeDensity === 0) return 1
  return visualWeight(guardMm, nativeDensity) / nativeDensity
}

// --- Contrast score ----------------------------------------------------------

const SCORE_GAIN = 397.2
const SCORE_OFFSET = 0.2254

export interface CutState {
  topGuard: number // guard applied to frontal/midScalp/crown
  sideGuard: number // guard applied to temporals/occipital/nape
}

function regionApparentMm(region: 'top' | 'side', mm: number): number {
  const zones = ZONES.filter((z) => z.region === region)
  const sum = zones.reduce((acc, z) => acc + apparentDensity(mm, z.nativeDensity), 0)
  return sum / zones.length
}

// contrastScoreFromMm — 0..100 from explicit lengths. Used by M4 (regrowth),
// where the length is not a guard on the ladder.
export function contrastScoreFromMm(topMm: number, sideMm: number): number {
  const raw = regionApparentMm('side', sideMm) - regionApparentMm('top', topMm)
  return Math.round(clamp(SCORE_GAIN * (raw - SCORE_OFFSET), 0, 100))
}

// contrastScore — 0..100. The gradient between the dense side/back frame and the
// top/crown it surrounds. High = ring of fire; low = even, owned buzz.
export function contrastScore(cut: CutState): number {
  return contrastScoreFromMm(guardToMm(cut.topGuard), guardToMm(cut.sideGuard))
}

export function contrastBand(score: number): 'HIGH' | 'MEDIUM' | 'LOW' {
  if (score >= 60) return 'HIGH'
  if (score >= 30) return 'MEDIUM'
  return 'LOW'
}

// --- Presets (from HANDOFF §M1 and playbook) ---------------------------------

export interface Preset {
  id: string
  label: string
  cut: CutState
}

export const PRESETS: Preset[] = [
  { id: 'current', label: 'CURRENT', cut: { topGuard: 4, sideGuard: 1 } },
  { id: 'uniform2', label: '#2 UNIFORM', cut: { topGuard: 2, sideGuard: 2 } },
  { id: 'lowTaper', label: '#2/#1.5 LOW TAPER', cut: { topGuard: 2, sideGuard: 1.5 } },
  { id: 'uniform1', label: '#1 UNIFORM', cut: { topGuard: 1, sideGuard: 1 } },
  { id: 'half', label: '#0.5', cut: { topGuard: 0.5, sideGuard: 0.5 } },
]

// --- helpers -----------------------------------------------------------------

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x))
}
