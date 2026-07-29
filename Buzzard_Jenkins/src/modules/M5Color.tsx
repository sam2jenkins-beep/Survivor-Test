import { useState } from 'react'
import { hairScalpDelta } from '../engine/color'
import ModuleFrame from '../components/ModuleFrame'
import ColorPatch from '../components/ColorPatch'

// Two colour pickers, seeded to his values (fair scalp, dirty blond). The delta
// is a perceptual ΔE2000 (hand-written, no dependency). It is framed as relative
// contrast, not a clinical number: the playbook gives the principle, not a
// threshold. Dragging hair toward dark spikes the delta and visibly worsens the
// patch, which is the whole case against dyeing dark.

const SEED = { hair: '#a07d4e', scalp: '#e7ccb4' }

const PRESETS = [
  { id: 'natural', label: 'NATURAL', hair: '#a07d4e' },
  { id: 'dark', label: 'DYED DARK', hair: '#241a12' },
  { id: 'light', label: 'LIGHTENED', hair: '#cdb488' },
]

// Thresholds set so his actual colouring (dirty blond on fair skin, ΔE ~24)
// reads LOW: it is already a low-contrast advantage. Only dyeing dark (ΔE ~72)
// spikes to HIGH. The number is a relative index, not a clinical figure.
function band(delta: number): { label: string; tint: string } {
  if (delta >= 48) return { label: 'HIGH', tint: 'text-signal' }
  if (delta >= 25) return { label: 'MEDIUM', tint: 'text-ink' }
  return { label: 'LOW', tint: 'text-muted' }
}

export default function M5Color() {
  const [hair, setHair] = useState(SEED.hair)
  const [scalp, setScalp] = useState(SEED.scalp)
  const delta = hairScalpDelta(hair, scalp)
  const b = band(delta)

  return (
    <ModuleFrame id="m5" module="M5" title="The Color Problem">
      <p className="mb-5 text-sm leading-relaxed text-muted">
        Thinning is visible because scalp shows between the hairs. The more hair colour differs from
        scalp colour, the more those gaps pop. So the only useful colour move is to narrow the gap,
        never widen it.
      </p>

      <ColorPatch hair={hair} scalp={scalp} />

      <div className="mt-3 flex items-end justify-between border-b border-line pb-3">
        <span className="text-[11px] uppercase tracking-[0.24em] text-muted">
          Hair–scalp contrast
        </span>
        <div className="flex items-baseline gap-2">
          <span className={`font-display text-[11px] font-semibold tracking-[0.18em] ${b.tint}`}>
            {b.label}
          </span>
          <span className={`tnum font-display text-4xl font-bold ${b.tint}`}>{delta.toFixed(0)}</span>
        </div>
      </div>

      {/* Pickers */}
      <div className="mt-4 flex gap-3">
        {[
          { key: 'hair', label: 'HAIR', value: hair, set: setHair },
          { key: 'scalp', label: 'SCALP', value: scalp, set: setScalp },
        ].map((p) => (
          <div key={p.key} className="flex flex-1 items-center gap-3 rounded-lg border border-line bg-panel p-3">
            <input
              type="color"
              value={p.value}
              onChange={(e) => p.set(e.target.value)}
              aria-label={`${p.label} colour`}
              className="size-9 shrink-0 cursor-pointer rounded-md border border-line bg-transparent"
            />
            <div className="leading-tight">
              <div className="text-[11px] font-medium tracking-[0.16em] text-muted">{p.label}</div>
              <div className="tnum text-[11px] uppercase text-faint">{p.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Presets */}
      <div className="mt-3 flex gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setHair(p.hair)}
            aria-pressed={hair.toLowerCase() === p.hair.toLowerCase()}
            className={`flex-1 rounded-md border px-2 py-2 text-[11px] font-medium tracking-wide transition-colors ${
              hair.toLowerCase() === p.hair.toLowerCase()
                ? 'border-signal/60 bg-signal/10 text-ink'
                : 'border-line bg-panel text-muted'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <p className="mt-5 text-[13px] leading-relaxed text-muted">
        Dirty blond on fair skin is already a low-contrast combination, which is a structural
        advantage here, worth leaning into rather than covering up. Going darker widens the gap and
        makes the scalp show through more; if anything, lighter is the direction that helps. At buzz
        length the colour question mostly dissolves on its own.
      </p>
    </ModuleFrame>
  )
}
