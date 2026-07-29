import { useState } from 'react'
import { guardToMm, contrastScoreFromMm, contrastBand, GUARD_LADDER } from '../engine/contrast'
import { useStore } from '../store'
import ModuleFrame from '../components/ModuleFrame'
import HeadCanvas from '../components/HeadCanvas'

// Growth is ~0.5mm/week (playbook). Set a starting buzz and watch the contrast
// climb as the crown grows back through. That climb is the argument for owning
// the clippers and re-buzzing on a rhythm rather than waiting on a barber.

const GROWTH_MM_PER_WEEK = 0.5
const START_GUARDS = GUARD_LADDER.filter((g) => g <= 2) // #0.5 .. #2
const MARKERS = [0, 3, 7, 14, 21]

function mmAtDay(startMm: number, day: number): number {
  return startMm + (GROWTH_MM_PER_WEEK * day) / 7
}

function daysSince(iso: string): number {
  const then = new Date(iso + 'T00:00:00')
  if (Number.isNaN(then.getTime())) return 0
  const ms = Date.now() - then.getTime()
  return Math.max(0, Math.floor(ms / 86400000))
}

export default function M4Clock() {
  const lastBuzz = useStore((s) => s.lastBuzz)
  const setLastBuzz = useStore((s) => s.setLastBuzz)

  const [startGuard, setStartGuard] = useState(2)
  const [day, setDay] = useState(() => (lastBuzz ? Math.min(21, daysSince(lastBuzz)) : 0))

  const startMm = guardToMm(startGuard)
  const mm = mmAtDay(startMm, day)
  const score = contrastScoreFromMm(mm, mm)
  const band = contrastBand(score)
  const since = lastBuzz ? daysSince(lastBuzz) : null

  return (
    <ModuleFrame id="m4" module="M4" title="The Clock">
      <p className="mb-5 text-sm leading-relaxed text-muted">
        Hair grows about half a millimetre a week. A fresh buzz reads even; a few weeks on, the crown
        starts showing through again and the contrast climbs. That is the case for re-buzzing on a
        rhythm, which means owning the clippers rather than waiting on an appointment.
      </p>

      {since !== null && (
        <div className="mb-4 rounded-md border border-line bg-panel px-3 py-2 text-[13px] text-muted">
          Last buzz <span className="tnum text-ink">{since}</span> {since === 1 ? 'day' : 'days'} ago.
          You are here on the clock.
        </div>
      )}

      <div className="mx-auto aspect-[320/380] w-full max-w-[230px]">
        <HeadCanvas
          topMm={mm}
          sideMm={mm}
          ariaLabel={`Uniform buzz starting at guard ${startGuard}, ${day} days of regrowth. Contrast index ${score}, ${band.toLowerCase()}.`}
        />
      </div>

      <div className="mt-2 flex items-baseline justify-between border-b border-line pb-2">
        <span className="text-[11px] uppercase tracking-[0.24em] text-muted">
          Day <span className="tnum text-ink">{day}</span>
        </span>
        <span
          className={`tnum font-display text-3xl font-bold ${
            band === 'HIGH' ? 'text-signal' : band === 'MEDIUM' ? 'text-ink' : 'text-muted'
          }`}
        >
          {score}
        </span>
      </div>

      {/* Day scrubber with fixed markers */}
      <div className="mt-4">
        <label htmlFor="clock-day" className="sr-only">
          Days since buzz
        </label>
        <input
          id="clock-day"
          className="range"
          type="range"
          min={0}
          max={21}
          step={1}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          aria-valuetext={`day ${day}`}
        />
        <div className="mt-1 flex justify-between text-[10px] tabular-nums text-faint">
          {MARKERS.map((d) => (
            <span key={d}>{d}d</span>
          ))}
        </div>
      </div>

      {/* Starting buzz */}
      <div className="mt-5">
        <div className="mb-1.5 text-xs font-medium tracking-[0.18em] text-muted">STARTING BUZZ</div>
        <div className="flex gap-2">
          {START_GUARDS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setStartGuard(g)}
              aria-pressed={g === startGuard}
              className={`flex-1 rounded-md border px-2 py-2 text-sm transition-colors ${
                g === startGuard
                  ? 'border-signal/60 bg-signal/10 text-ink'
                  : 'border-line bg-panel text-muted'
              }`}
            >
              #{g}
            </button>
          ))}
        </div>
      </div>

      {/* Last-buzz date + recommendation */}
      <div className="mt-5 rounded-lg border border-line bg-panel p-4">
        <label htmlFor="last-buzz" className="text-xs font-medium tracking-[0.18em] text-muted">
          LAST BUZZ
        </label>
        <input
          id="last-buzz"
          type="date"
          value={lastBuzz ?? ''}
          max={new Date().toISOString().slice(0, 10)}
          onChange={(e) => {
            const v = e.target.value || null
            setLastBuzz(v)
            if (v) setDay(Math.min(21, daysSince(v)))
          }}
          className="mt-2 w-full rounded-md border border-line bg-panel-2 px-3 py-2 text-sm text-ink [color-scheme:dark]"
        />
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          For a thinning crown, tighter maintenance matters more, since regrowth is exactly when the
          sparse zone reappears. Re-buzzing every one to two weeks keeps it even; edges every few days
          if you want them crisp.
        </p>
      </div>
    </ModuleFrame>
  )
}
