import { useState } from 'react'
import {
  DOT_TRIALS,
  RELATIVE_HEADLINE,
  RELATIVE_DETAIL,
  NOCEBO_ROWS,
  ROUTE_ROWS,
  UNSETTLED,
  CLOSING,
  MED_SOURCES,
  type DotTrial,
} from '../data/medication'

// M10 — THE NUMBERS. Placed between M6 and M7, collapsed by default behind a
// single quiet line. It never recommends taking anything: it converts relative
// framing into absolute framing, shows the nocebo effect, notes the topical
// route, and states plainly what the evidence does not settle. Binding tone
// rules live in M10_ADDENDUM.md. The amber accent marks only live toggle state.

// --- 10a: the dot grid --------------------------------------------------------

function DotArray({ red, label }: { red: number; label: string }) {
  const dots = Array.from({ length: 100 }, (_, i) => i < red)
  return (
    <div className="flex-1">
      <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{label}</div>
      <div
        className="grid grid-cols-10 gap-[3px]"
        role="img"
        aria-label={`${label}: ${red} of 100 reported a sexual side effect`}
      >
        {dots.map((isRed, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[1px] ${
              isRed ? 'bg-signal' : 'bg-line-bright'
            } ${isRed && i >= red - 2 ? 'animate-[pulse_1.4s_ease-in-out_infinite]' : ''}`}
          />
        ))}
      </div>
    </div>
  )
}

function DotGrid() {
  const [absolute, setAbsolute] = useState(false)
  const [trialId, setTrialId] = useState('meta')
  const trial = DOT_TRIALS.find((t) => t.id === trialId) ?? DOT_TRIALS[2]

  return (
    <div className="rounded-lg border border-line bg-panel p-4">
      {/* Headline banner (relative framing) */}
      <div className="mb-3 border-b border-line pb-3">
        <div
          className={`font-display text-sm font-semibold tracking-[0.06em] ${
            absolute ? 'text-faint' : 'text-ink'
          }`}
        >
          “{RELATIVE_HEADLINE}”
        </div>
        <div className="tnum mt-0.5 text-[11px] text-faint">{RELATIVE_DETAIL}</div>
      </div>

      {/* RELATIVE / ABSOLUTE toggle */}
      <div className="mb-4 flex gap-2" role="group" aria-label="Framing">
        {([false, true] as const).map((abs) => (
          <button
            key={String(abs)}
            type="button"
            onClick={() => setAbsolute(abs)}
            aria-pressed={absolute === abs}
            className={`flex-1 rounded-md border px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              absolute === abs
                ? 'border-signal/60 bg-signal/10 text-ink'
                : 'border-line bg-panel-2 text-muted'
            }`}
          >
            {abs ? 'Absolute' : 'Relative'}
          </button>
        ))}
      </div>

      {absolute ? (
        <>
          <div className="flex gap-4">
            <DotArray red={trial.placeboDots} label="Placebo" />
            <DotArray red={trial.finDots} label="Finasteride 1mg" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {DOT_TRIALS.map((t) => (
              <TrialChip key={t.id} trial={t} active={t.id === trialId} onPick={() => setTrialId(t.id)} />
            ))}
          </div>
        </>
      ) : (
        <p className="py-6 text-center text-sm leading-relaxed text-muted">
          A relative figure without its base rate is close to meaningless. Switch to absolute framing to
          see what the same finding looks like in men, out of a hundred.
        </p>
      )}

      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        Both numbers are true. “66% more likely” and “two more men in a hundred” describe the identical
        finding. One of them is the one you can actually make a decision with.
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-faint">
        And the placebo arm is not nothing: in {trial.label} ({trial.n}), {trial.placeboPct}% reported a
        sexual side effect on a sugar pill. That is the number nobody quotes, and it is the key to reading
        the drug arm correctly.
      </p>
    </div>
  )
}

function TrialChip({ trial, active, onPick }: { trial: DotTrial; active: boolean; onPick: () => void }) {
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={active}
      className={`rounded-full border px-3 py-1 text-[11px] transition-colors ${
        active ? 'border-signal/60 bg-signal/10 text-ink' : 'border-line text-muted'
      }`}
    >
      {trial.label} <span className="tnum text-faint">{trial.attributable}</span>
    </button>
  )
}

// --- 10b: the nocebo ----------------------------------------------------------

function Nocebo() {
  const [told, setTold] = useState(true)

  return (
    <div className="mt-4 rounded-lg border border-line bg-panel p-4">
      <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">The nocebo</div>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        Same molecule, same dose, randomized. The only variable was whether the men were told about sexual
        side effects beforehand.
      </p>

      <div className="mt-4 flex gap-2" role="group" aria-label="Told or not told">
        {([false, true] as const).map((t) => (
          <button
            key={String(t)}
            type="button"
            onClick={() => setTold(t)}
            aria-pressed={told === t}
            className={`flex-1 rounded-md border px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
              told === t ? 'border-signal/60 bg-signal/10 text-ink' : 'border-line bg-panel-2 text-muted'
            }`}
          >
            {t ? 'Told' : 'Not told'}
          </button>
        ))}
      </div>

      <ul className="mt-4 flex flex-col gap-2.5">
        {NOCEBO_ROWS.map((r) => {
          const value = told ? r.informed : r.notInformed
          return (
            <li key={r.effect}>
              <div className="mb-1 flex items-baseline justify-between text-[12px]">
                <span className={r.emphasize ? 'text-ink' : 'text-muted'}>{r.effect}</span>
                <span className={`tnum ${r.emphasize ? 'text-signal' : 'text-muted'}`}>{value}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-signal transition-[width] duration-500"
                  style={{ width: `${(value / 43.6) * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        This does not mean the side effects aren’t real, and it does not mean anyone made them up. It means
        expectation is a pharmacologically active ingredient. If you go in braced for it, your odds change —
        measurably, in a controlled trial. That cuts both ways, and it is worth knowing before you decide
        anything.
      </p>
      <p className="mt-2 text-[11px] leading-relaxed text-faint">
        This trial used 5mg finasteride in BPH patients, not the 1mg dose for hair loss. It is still the
        cleanest demonstration of the nocebo mechanism on record.
      </p>
    </div>
  )
}

// --- 10c: the route -----------------------------------------------------------

function Route() {
  return (
    <div className="mt-4 rounded-lg border border-line bg-panel p-4">
      <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">The route</div>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        Oral is not the only form. Topical finasteride reached numerically similar efficacy with far lower
        systemic exposure — the objection most men have.
      </p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-line text-faint">
              <th className="py-1.5 pr-2 font-medium"> </th>
              <th className="py-1.5 pr-2 font-medium">Oral 1mg</th>
              <th className="py-1.5 font-medium">Topical 0.25%</th>
            </tr>
          </thead>
          <tbody>
            {ROUTE_ROWS.map((r) => (
              <tr key={r.metric} className="border-b border-line/60 align-top">
                <td className="py-2 pr-2 text-muted">{r.metric}</td>
                <td className="tnum py-2 pr-2 text-muted">{r.oral}</td>
                <td className="tnum py-2 text-ink">{r.topical}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-faint">
        Caveats carry equal weight: smaller evidence base; compounded formulations vary in quality and are
        not FDA-approved as such; the FDA has logged a small number of libido/ED reports for compounded
        topicals. Not a free lunch — a different point on the curve.
      </p>
    </div>
  )
}

// --- 10d: what the numbers don't settle ---------------------------------------

function Unsettled() {
  return (
    <div className="mt-4 rounded-lg border border-line bg-panel p-4">
      <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
        What the numbers don’t settle
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {UNSETTLED.map((u, i) => (
          <li key={i} className="text-[13px] leading-relaxed text-muted">
            {u}
          </li>
        ))}
      </ul>
    </div>
  )
}

// --- the collapsed shell ------------------------------------------------------

export default function M10Numbers() {
  const [open, setOpen] = useState(false)

  return (
    <section id="m10" className="mx-auto w-full max-w-[430px] scroll-mt-4 px-5 py-16">
      <div className="border-t border-line pt-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="m10-body"
          className="flex w-full items-baseline gap-3 text-left"
        >
          <span className="font-display text-lg font-semibold tracking-tight text-faint">M10</span>
          <span className="font-display text-xl font-semibold tracking-tight text-ink">The Numbers</span>
          <span className="ml-auto text-sm text-muted">{open ? 'Close' : 'Open →'}</span>
        </button>

        {!open && (
          <p className="mt-3 text-[13px] leading-relaxed text-faint">
            A reference chapter on the medication figures, if and when you want it. Nothing here is a
            recommendation. Left closed by default.
          </p>
        )}
      </div>

      {open && (
        <div id="m10-body" className="mt-6">
          <p className="mb-5 text-sm leading-relaxed text-muted">
            Almost every number a man meets about finasteride is a relative figure. What follows translates
            those headlines into what they actually mean for one person, and then stops.
          </p>

          <DotGrid />
          <Nocebo />
          <Route />
          <Unsettled />

          <p className="mt-6 text-sm leading-relaxed text-ink">{CLOSING}</p>

          <div className="mt-6 border-t border-line pt-3">
            <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">Sources</div>
            <ul className="mt-2 flex flex-col gap-1.5">
              {MED_SOURCES.map((s) => (
                <li key={s.id} className="text-[11px] leading-relaxed text-faint">
                  {s.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  )
}
