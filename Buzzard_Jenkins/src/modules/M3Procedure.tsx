import { useState } from 'react'
import { BUZZ_STEPS, DIFFICULTY_LABEL, type Difficulty } from '../data/buzzSteps'
import { useStore } from '../store'
import ModuleFrame from '../components/ModuleFrame'
import StepDiagram from '../components/StepDiagram'
import MirrorWidget from '../components/MirrorWidget'

function DifficultyTag({ d }: { d: Difficulty }) {
  if (d === 'trivial') return null
  const hard = d === 'hard'
  return (
    <span
      className={`ml-auto shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide ${
        hard ? 'border-line-bright text-ink' : 'border-line text-faint'
      }`}
    >
      {DIFFICULTY_LABEL[d]}
    </span>
  )
}

export default function M3Procedure() {
  const completed = useStore((s) => s.progress.completedSteps)
  const toggleStep = useStore((s) => s.toggleStep)
  const [active, setActive] = useState('against-grain')
  const step = BUZZ_STEPS.find((s) => s.id === active) ?? BUZZ_STEPS[0]
  const doneCount = completed.length

  return (
    <ModuleFrame id="m3" module="M3" title="The Procedure">
      <p className="mb-5 text-sm leading-relaxed text-muted">
        Ten minutes, once you have done it once. Nine steps, and only one of them, the nape, needs a
        careful hand. Everything else is a uniform pass. Tap a step to see it; check it off as you go
        (it saves, so you can keep this open mid-cut).
      </p>

      {/* Active-step diagram */}
      <div className="mb-5 rounded-lg border border-line bg-panel p-4">
        <div className="mx-auto max-w-[220px]">
          <StepDiagram stepId={step.id} />
        </div>
        <div className="mt-3">
          <div className="font-display text-base font-semibold text-ink">
            {step.n}. {step.title}
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{step.detail}</p>
        </div>
      </div>

      {/* Step list */}
      <ol className="mb-6 flex flex-col gap-1.5">
        {BUZZ_STEPS.map((s) => {
          const isDone = completed.includes(s.id)
          const isActive = s.id === active
          return (
            <li key={s.id}>
              <div
                className={`flex items-center gap-3 rounded-md border px-3 py-2.5 transition-colors ${
                  isActive ? 'border-line-bright bg-panel-2' : 'border-line bg-panel'
                }`}
              >
                <input
                  id={`step-${s.id}`}
                  type="checkbox"
                  checked={isDone}
                  onChange={() => toggleStep(s.id)}
                  className="size-4 accent-[var(--color-signal)]"
                  aria-label={`Mark step ${s.n} done`}
                />
                <button
                  type="button"
                  onClick={() => setActive(s.id)}
                  className="flex flex-1 items-center gap-2 text-left"
                  aria-pressed={isActive}
                >
                  <span className="tnum text-xs text-faint">{s.n}</span>
                  <span className={`text-[13px] ${isDone ? 'text-faint line-through' : 'text-ink'}`}>
                    {s.title}
                  </span>
                  <DifficultyTag d={s.difficulty} />
                </button>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mb-6 flex items-center justify-between text-xs">
        <span className="tnum text-muted">
          {doneCount} / {BUZZ_STEPS.length} checked
        </span>
        <span className="text-faint">saved to this device</span>
      </div>

      <MirrorWidget />
    </ModuleFrame>
  )
}
