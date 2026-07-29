import { useState } from 'react'
import { INTERVENTIONS, type Grade, type Verdict, type Citation } from '../data/evidence'
import ModuleFrame from '../components/ModuleFrame'

const FILTERS: (Verdict | 'ALL')[] = ['ALL', 'DO THIS', 'OPTIONAL', 'SKIP']
const GRADE_ORDER: Record<Grade, number> = { B: 0, C: 1, F: 2 }

function GradeBadge({ grade }: { grade: Grade }) {
  const cls =
    grade === 'B'
      ? 'border-line-bright text-ink'
      : grade === 'C'
        ? 'border-line text-muted'
        : 'border-[#c0553a]/50 text-[#d17555]'
  return (
    <span className={`inline-flex size-6 items-center justify-center rounded border font-display text-xs font-semibold ${cls}`}>
      {grade}
    </span>
  )
}

function CitationBody({ c }: { c: Citation }) {
  return (
    <div className="mt-2 border-t border-line pt-2 text-[12px] leading-relaxed text-muted">
      <div className="text-faint">
        {c.study}
        {c.year > 0 ? `, ${c.year}` : ''}
        {c.journal ? ` · ${c.journal}` : ''}
        {c.n ? ` · ${c.n}` : ''}
      </div>
      <p className="mt-1">{c.effect}</p>
      <p className="mt-1 text-faint">Caveat: {c.caveat}</p>
    </div>
  )
}

export default function M6Evidence() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL')
  const [open, setOpen] = useState<string | null>(null)

  const rows = INTERVENTIONS.filter((i) => filter === 'ALL' || i.verdict === filter).sort(
    (a, b) => GRADE_ORDER[a.grade] - GRADE_ORDER[b.grade],
  )

  return (
    <ModuleFrame id="m6" module="M6" title="The Evidence Table">
      {/* Persistent banner — stated plainly, once. */}
      <div className="mb-5 rounded-lg border border-line bg-panel px-4 py-3 text-[13px] leading-relaxed text-muted">
        None of this regrows a Norwood 3.5. The ceiling is slowing progression and improving the hair
        that is already there. The haircut is doing about 90% of the work. What follows is graded
        honestly, which is what makes the do-this rows worth trusting.
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium tracking-wide transition-colors ${
              filter === f ? 'border-signal/60 bg-signal/10 text-ink' : 'border-line text-muted'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-1.5">
        {rows.map((i) => {
          const isOpen = open === i.id
          return (
            <li key={i.id} className="rounded-lg border border-line bg-panel">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : i.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 px-3 py-3 text-left"
              >
                <GradeBadge grade={i.grade} />
                <span className="flex-1 text-[13px] text-ink">{i.name}</span>
                <span className="tnum text-[11px] text-faint">{i.cost}</span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium tracking-wide ${
                    i.verdict === 'DO THIS'
                      ? 'text-ink'
                      : i.verdict === 'SKIP'
                        ? 'text-[#d17555]'
                        : 'text-faint'
                  }`}
                >
                  {i.verdict}
                </span>
              </button>
              {isOpen && (
                <div className="px-3 pb-3">
                  <p className="text-[13px] leading-relaxed text-muted">{i.line}</p>
                  <div className="mt-1 flex gap-4 text-[11px] text-faint">
                    <span>effort: {i.effort}</span>
                    <span>cost: {i.cost}</span>
                  </div>
                  <CitationBody c={i.citation} />
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </ModuleFrame>
  )
}
