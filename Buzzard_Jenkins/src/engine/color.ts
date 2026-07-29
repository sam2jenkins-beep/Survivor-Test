// Perceptual colour distance, written by hand. No dependency (HANDOFF §M5).
//
// The value it produces is an ILLUSTRATIVE relative figure: the playbook gives no
// clinical threshold, only the principle that more hair/scalp contrast makes the
// gaps pop. So the module frames ΔE as "higher = more contrast", never as a
// medical number. Pipeline: sRGB hex -> linear -> XYZ (D65) -> CIELAB -> ΔE2000.

export interface Lab {
  L: number
  a: number
  b: number
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function srgbToLinear(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function hexToLab(hex: string): Lab {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear)
  // linear sRGB -> XYZ (D65)
  const x = r * 0.4124564 + g * 0.3575761 + b * 0.1804375
  const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175
  const z = r * 0.0193339 + g * 0.119192 + b * 0.9503041
  // normalize by D65 reference white
  const xn = x / 0.95047
  const yn = y / 1.0
  const zn = z / 1.08883
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const fx = f(xn)
  const fy = f(yn)
  const fz = f(zn)
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

const RAD = Math.PI / 180
const DEG = 180 / Math.PI

// CIEDE2000. Reference: Sharma, Wu & Dalal (2005).
export function deltaE2000(l1: Lab, l2: Lab): number {
  const { L: L1, a: a1, b: b1 } = l1
  const { L: L2, a: a2, b: b2 } = l2

  const avgLp = (L1 + L2) / 2
  const c1 = Math.hypot(a1, b1)
  const c2 = Math.hypot(a2, b2)
  const avgC = (c1 + c2) / 2

  const g = 0.5 * (1 - Math.sqrt(Math.pow(avgC, 7) / (Math.pow(avgC, 7) + Math.pow(25, 7))))
  const a1p = a1 * (1 + g)
  const a2p = a2 * (1 + g)
  const c1p = Math.hypot(a1p, b1)
  const c2p = Math.hypot(a2p, b2)
  const avgCp = (c1p + c2p) / 2

  const hue = (ap: number, bp: number) => {
    if (ap === 0 && bp === 0) return 0
    const h = Math.atan2(bp, ap) * DEG
    return h >= 0 ? h : h + 360
  }
  const h1p = hue(a1p, b1)
  const h2p = hue(a2p, b2)

  const dLp = L2 - L1
  const dCp = c2p - c1p

  let dhp: number
  if (c1p * c2p === 0) dhp = 0
  else {
    const diff = h2p - h1p
    if (Math.abs(diff) <= 180) dhp = diff
    else dhp = diff > 180 ? diff - 360 : diff + 360
  }
  const dHp = 2 * Math.sqrt(c1p * c2p) * Math.sin((dhp * RAD) / 2)

  let avgHp: number
  if (c1p * c2p === 0) avgHp = h1p + h2p
  else if (Math.abs(h1p - h2p) <= 180) avgHp = (h1p + h2p) / 2
  else avgHp = h1p + h2p < 360 ? (h1p + h2p + 360) / 2 : (h1p + h2p - 360) / 2

  const t =
    1 -
    0.17 * Math.cos((avgHp - 30) * RAD) +
    0.24 * Math.cos(2 * avgHp * RAD) +
    0.32 * Math.cos((3 * avgHp + 6) * RAD) -
    0.2 * Math.cos((4 * avgHp - 63) * RAD)

  const dRo = 30 * Math.exp(-Math.pow((avgHp - 275) / 25, 2))
  const rc = 2 * Math.sqrt(Math.pow(avgCp, 7) / (Math.pow(avgCp, 7) + Math.pow(25, 7)))
  const sl = 1 + (0.015 * Math.pow(avgLp - 50, 2)) / Math.sqrt(20 + Math.pow(avgLp - 50, 2))
  const sc = 1 + 0.045 * avgCp
  const sh = 1 + 0.015 * avgCp * t
  const rt = -Math.sin(2 * dRo * RAD) * rc

  return Math.sqrt(
    Math.pow(dLp / sl, 2) +
      Math.pow(dCp / sc, 2) +
      Math.pow(dHp / sh, 2) +
      rt * (dCp / sc) * (dHp / sh),
  )
}

export function hairScalpDelta(hairHex: string, scalpHex: string): number {
  return deltaE2000(hexToLab(hairHex), hexToLab(scalpHex))
}
