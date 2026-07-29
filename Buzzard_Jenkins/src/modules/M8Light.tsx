import { useStore } from '../store'
import ModuleFrame from '../components/ModuleFrame'
import HeadCanvas from '../components/HeadCanvas'
import { contrastScore, guardToMm } from '../engine/contrast'

// The Light. Same head, different light. Overhead light rakes across the crown
// and lights the scalp through the thinning; front or slightly-below light reads
// even. A matte scalp photographs far better than a shiny one. (Playbook Part 5.)

function angleLabel(a: number): string {
  if (a > 0.33) return 'OVERHEAD'
  if (a < -0.33) return 'BELOW'
  return 'FRONT'
}

export default function M8Light() {
  const sim = useStore((s) => s.sim)
  const setLightAngle = useStore((s) => s.setLightAngle)
  const setMatte = useStore((s) => s.setMatte)
  const score = contrastScore({ topGuard: sim.topGuard, sideGuard: sim.sideGuard })

  return (
    <ModuleFrame id="m8" module="M8" title="The Light">
      <p className="mb-4 text-sm leading-relaxed text-muted">
        The cut is only half of it. Overhead light shines straight through the top and lights the
        scalp; front or slightly-below light is far kinder. This is why the same head looks worse
        under a ceiling downlight than facing a window.
      </p>

      <div className="mx-auto aspect-[320/380] w-full max-w-[260px]">
        <HeadCanvas
          topMm={guardToMm(sim.topGuard)}
          sideMm={guardToMm(sim.sideGuard)}
          lightAngle={sim.lightAngle}
          matte={sim.matte}
          ariaLabel={`Head under ${angleLabel(sim.lightAngle).toLowerCase()} light, ${
            sim.matte ? 'matte' : 'shiny'
          } scalp. Current cut contrast index ${score}.`}
        />
      </div>

      <div className="mt-5">
        <div className="mb-1 flex items-baseline justify-between">
          <label htmlFor="light-angle" className="text-xs font-medium tracking-[0.18em] text-muted">
            LIGHT
          </label>
          <span className="font-display text-sm font-semibold tracking-[0.14em] text-signal">
            {angleLabel(sim.lightAngle)}
          </span>
        </div>
        <input
          id="light-angle"
          className="range"
          type="range"
          min={-1}
          max={1}
          step={0.02}
          value={sim.lightAngle}
          aria-valuetext={angleLabel(sim.lightAngle).toLowerCase()}
          onChange={(e) => setLightAngle(Number(e.target.value))}
        />
        <div className="mt-1 flex justify-between text-[10px] tracking-wide text-faint">
          <span>BELOW</span>
          <span>FRONT</span>
          <span>OVERHEAD</span>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2" role="group" aria-label="Scalp finish">
        {(['matte', 'shiny'] as const).map((f) => {
          const on = (f === 'matte') === sim.matte
          return (
            <button
              key={f}
              type="button"
              onClick={() => setMatte(f === 'matte')}
              aria-pressed={on}
              className={`flex-1 rounded-md border px-3 py-2 text-sm capitalize transition-colors ${
                on ? 'border-signal/60 bg-signal/10 text-ink' : 'border-line bg-panel text-muted'
              }`}
            >
              {f}
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        A matte scalp photographs calmer and more even; shine catches highlights and exaggerates
        every contour. A mattifying, fragrance-free scalp moisturizer and a blot of oil do the job.
      </p>
    </ModuleFrame>
  )
}
