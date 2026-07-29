import { GUARDS } from '../data/guards'
import { useStore } from '../store'
import ModuleFrame from '../components/ModuleFrame'
import SwatchCanvas from '../components/SwatchCanvas'

// #6 down to #0.5 as a horizontal scroll-snap rail. Each rung shows what that
// length reads like on a thin crown. Clicking a rung sets the engine to
// uniform-at-that-length and scrolls up to the score (modules talk via the store).

const RUNGS = [...GUARDS].reverse()

export default function M2Ladder() {
  const applyCut = useStore((s) => s.applyCut)

  function pick(guard: number) {
    applyCut({ topGuard: guard, sideGuard: guard })
    document.getElementById('m1')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <ModuleFrame id="m2" module="M2" title="The Ladder">
      <p className="mb-5 text-sm leading-relaxed text-muted">
        The same length reads differently on a thin zone. Longer guards let light through the
        crown; shorter guards read as even coverage. Tap any rung to set the whole head to it.
      </p>
      <div className="-mx-5 overflow-x-auto px-5">
        <ul className="flex snap-x snap-mandatory gap-3 pb-2">
          {RUNGS.map((g) => (
            <li key={g.guard} className="snap-start">
              <button
                type="button"
                onClick={() => pick(g.guard)}
                className="flex w-[180px] shrink-0 flex-col rounded-lg border border-line bg-panel p-3 text-left transition-colors hover:border-line-bright"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-2xl font-semibold text-ink">#{g.guard}</span>
                  <span className="tnum text-xs text-faint">
                    {g.mm}mm · {g.inches}
                  </span>
                </div>
                <div className="my-3 overflow-hidden rounded-md">
                  <SwatchCanvas guard={g.guard} />
                </div>
                <p className="text-[12px] leading-snug text-muted">{g.reads}</p>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ModuleFrame>
  )
}
