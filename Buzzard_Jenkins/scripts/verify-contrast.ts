// Gate 1 verification. Run: npx tsx scripts/verify-contrast.ts
//
// Prints two tables:
//   (A) visualWeight across the guard ladder at density 0.30 vs 0.95 — must
//       diverge in OPPOSITE directions (CLAUDE.md mandate).
//   (B) composite Contrast Score for all five presets — CURRENT must land ~85
//       and #2 UNIFORM ~12 (the strengthened Gate 1 from the plan).

import {
  GUARD_LADDER,
  guardToMm,
  visualWeight,
  coverageFactor,
  contrastScore,
  contrastBand,
  PRESETS,
} from '../src/engine/contrast.ts'

const f = (n: number, w = 6) => n.toFixed(3).padStart(w)
const s = (str: string, w: number) => str.padEnd(w)

console.log('\n=== TABLE A: visualWeight vs length (must diverge oppositely) ===\n')
console.log(
  s('guard', 7) + s('mm', 7) + s('vw@0.30', 10) + s('cf@0.30', 10) + s('vw@0.95', 10) + s('cf@0.95', 10),
)
console.log('-'.repeat(54))
let prevLow: number | null = null
let prevHigh: number | null = null
let lowMonotoneDown = true
let highMonotoneUp = true
for (const g of GUARD_LADDER) {
  const mm = guardToMm(g)
  const vwLow = visualWeight(mm, 0.3)
  const vwHigh = visualWeight(mm, 0.95)
  if (prevLow !== null && vwLow > prevLow + 1e-9) lowMonotoneDown = false
  if (prevHigh !== null && vwHigh < prevHigh - 1e-9) highMonotoneUp = false
  prevLow = vwLow
  prevHigh = vwHigh
  console.log(
    s('#' + g, 7) +
      s(String(mm), 7) +
      f(vwLow, 10) +
      f(coverageFactor(mm, 0.3), 10) +
      f(vwHigh, 10) +
      f(coverageFactor(mm, 0.95), 10),
  )
}
console.log('')
console.log(`  density 0.30 (sparse) visualWeight DROPS with length : ${lowMonotoneDown ? 'PASS' : 'FAIL'}`)
console.log(`  density 0.95 (dense)  visualWeight RISES with length : ${highMonotoneUp ? 'PASS' : 'FAIL'}`)

console.log('\n=== TABLE B: Contrast Score by preset ===\n')
console.log(s('preset', 22) + s('top', 6) + s('side', 6) + s('score', 8) + 'band')
console.log('-'.repeat(46))
const targets: Record<string, number> = { current: 85, uniform2: 12 }
let endpointsOk = true
for (const p of PRESETS) {
  const score = contrastScore(p.cut)
  console.log(
    s(p.label, 22) +
      s('#' + p.cut.topGuard, 6) +
      s('#' + p.cut.sideGuard, 6) +
      s(String(score), 8) +
      contrastBand(score),
  )
  if (p.id in targets && Math.abs(score - targets[p.id]) > 3) endpointsOk = false
}
console.log('')
console.log(`  CURRENT ~85 and #2 UNIFORM ~12 (±3) : ${endpointsOk ? 'PASS' : 'FAIL'}`)

// Monotonicity of the whole ladder as a uniform cut: shorter must never score
// higher (shorter uniform = lower contrast, per playbook).
console.log('\n=== TABLE C: uniform cut, full ladder (shorter => lower) ===\n')
console.log(s('uniform', 10) + s('score', 8) + 'band')
console.log('-'.repeat(24))
let prevScore: number | null = null
let uniformMonotone = true
for (const g of [...GUARD_LADDER].sort((a, b) => a - b)) {
  const score = contrastScore({ topGuard: g, sideGuard: g })
  if (prevScore !== null && score < prevScore - 0) {
    // shorter (earlier) should be <= longer; iterating ascending so score should rise
  }
  console.log(s('#' + g, 10) + s(String(score), 8) + contrastBand(score))
  if (prevScore !== null && score < prevScore) uniformMonotone = false
  prevScore = score
}
console.log('')
console.log(`  uniform score rises monotonically with guard length : ${uniformMonotone ? 'PASS' : 'FAIL'}`)
console.log('')
