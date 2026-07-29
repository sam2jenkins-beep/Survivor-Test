import { useStore } from '../store'
import {
  GUARD_LADDER,
  guardToMm,
  contrastScore,
  contrastBand,
  PRESETS,
  type CutState,
} from '../engine/contrast'
import HeadCanvas from '../components/HeadCanvas'

const LADDER: number[] = [...GUARD_LADDER]

function guardIndex(g: number): number {
  const i = LADDER.indexOf(g)
  return i < 0 ? 0 : i
}

function cutsEqual(a: CutState, b: CutState): boolean {
  return a.topGuard === b.topGuard && a.sideGuard === b.sideGuard
}

function headDescription(cut: CutState, score: number, band: string): string {
  return (
    `Generative rendering of a head with sides cut to guard ${cut.sideGuard} ` +
    `(${guardToMm(cut.sideGuard)} millimetres) and top to guard ${cut.topGuard} ` +
    `(${guardToMm(cut.topGuard)} millimetres). Contrast index ${score} of 100, ${band.toLowerCase()}. ` +
    `Higher contrast shows dense sides framing a sparse crown (the ring); lower contrast reads as even coverage.`
  )
}

function GuardSlider({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (g: number) => void
}) {
  const idx = guardIndex(value)
  const id = `guard-${label.toLowerCase()}`
  return (
    <div className="flex-1">
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={id} className="text-xs font-medium tracking-[0.18em] text-muted">
          {label}
        </label>
        <span className="tnum font-display text-signal">
          <span className="text-lg font-semibold">#{value}</span>
          <span className="ml-1.5 text-xs text-faint">{guardToMm(value)}mm</span>
        </span>
      </div>
      <input
        id={id}
        className="range"
        type="range"
        min={0}
        max={LADDER.length - 1}
        step={1}
        value={idx}
        aria-valuetext={`guard ${value}, ${guardToMm(value)} millimetres`}
        onChange={(e) => onChange(LADDER[Number(e.target.value)])}
      />
    </div>
  )
}

export default function M1ContrastEngine() {
  const { topGuard, sideGuard } = useStore((s) => s.sim)
  const setTopGuard = useStore((s) => s.setTopGuard)
  const setSideGuard = useStore((s) => s.setSideGuard)
  const applyCut = useStore((s) => s.applyCut)

  const cut: CutState = { topGuard, sideGuard }
  const score = contrastScore(cut)
  const band = contrastBand(score)

  const bandTint =
    band === 'HIGH' ? 'text-signal' : band === 'MEDIUM' ? 'text-ink' : 'text-muted'

  return (
    <section
      id="m1"
      aria-labelledby="m1-title"
      className="mx-auto flex min-h-[100svh] w-full max-w-[430px] flex-col scroll-mt-0 px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))]"
    >
      {/* Orientation: one static line, no narration. */}
      <header className="pt-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.34em] text-faint">
          Contrast Engine
        </p>
        <h1 id="m1-title" className="sr-only">
          The Contrast Engine
        </h1>
      </header>

      {/* Instrument readout */}
      <div className="mt-4 flex items-end justify-between border-b border-line pb-3">
        <div>
          <div className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted">
            Contrast
          </div>
          <div
            className={`${bandTint} font-display text-[13px] font-semibold tracking-[0.22em]`}
            aria-hidden="true"
          >
            {band}
          </div>
        </div>
        <div className="flex items-baseline gap-1" aria-live="polite">
          <span className={`tnum font-display text-[68px] font-bold leading-none ${bandTint}`}>
            {score}
          </span>
          <span className="mb-1 text-sm text-faint">/100</span>
        </div>
      </div>

      {/* Head */}
      <div className="relative mt-3 flex flex-1 items-center justify-center">
        <div className="aspect-[320/380] w-full max-w-[300px]">
          <HeadCanvas
            topMm={guardToMm(topGuard)}
            sideMm={guardToMm(sideGuard)}
            ariaLabel={headDescription(cut, score, band)}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="mt-2">
        <div className="flex gap-6">
          <GuardSlider label="SIDES" value={sideGuard} onChange={setSideGuard} />
          <GuardSlider label="TOP" value={topGuard} onChange={setTopGuard} />
        </div>
        <p className="mt-3 text-center text-[13px] text-muted">
          Drag either guard. Watch the number.
        </p>
      </div>

      {/* Presets */}
      <div className="mt-5 -mx-5 overflow-x-auto px-5">
        <div className="flex gap-2">
          {PRESETS.map((p) => {
            const ps = contrastScore(p.cut)
            const active = cutsEqual(p.cut, cut)
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyCut(p.cut)}
                aria-pressed={active}
                className={`shrink-0 rounded-md border px-3 py-2 text-left transition-colors ${
                  active
                    ? 'border-signal/60 bg-signal/10'
                    : 'border-line bg-panel hover:border-line-bright'
                }`}
              >
                <div className="whitespace-nowrap text-[11px] font-medium tracking-wide text-ink">
                  {p.label}
                </div>
                <div className="tnum mt-0.5 text-[11px] text-faint">
                  contrast <span className="text-muted">{ps}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
