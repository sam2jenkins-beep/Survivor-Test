import ModuleFrame from '../components/ModuleFrame'

// M9 — THE CASE. The only text-heavy section, and the last one. Quiet,
// typographically assured, no interaction. Tone rules (HANDOFF §M9): no
// second-person imperatives, no "you should feel." Present the findings, let
// them sit, get out. The site ends here — no CTA, no summary. The last thing on
// the page is a citation, so it closes like a document, not a pep talk.

interface Finding {
  study: string
  cite: string
  body: string
}

const FINDINGS: Finding[] = [
  {
    study: 'Mannes, 2013',
    cite: 'Mannes AE. “Shorn Scalps and Perceptions of Male Dominance.” Social Psychological and Personality Science, 2013.',
    body:
      'Across three studies, men with shaved heads were rated more dominant and more masculine, perceived as roughly an inch taller, and perceived as able to bench press about 13% more than comparable men with hair. The honest caveat: shaved rated below a full head of hair on attractiveness. The relevant comparison here isn’t shaved versus full. It’s owned versus disguised — and owned wins.',
  },
  {
    study: 'Kranz, 2011',
    cite: 'Kranz D. Body Image, 2011 — young men and androgenetic alopecia: acceptance versus avoidance, and psychological distress.',
    body:
      'Acceptance was negatively related to distress — even, or rather especially, when the stage of hair loss was advanced. Avoidance and compensation ran the other way, tracking with higher distress. The effect strengthens, not weakens, as hair loss progresses.',
  },
  {
    study: 'Cash, 1992',
    cite: 'Cash TF. Psychological effects of androgenetic alopecia in men. J Am Acad Dermatol, 1992.',
    body:
      'Distress ran highest among younger men with an earlier onset. Which is another way of saying it is a normal response for someone in exactly this position, and not a character flaw.',
  },
]

export default function M9Case() {
  return (
    <ModuleFrame id="m9" module="M9" title="The Case">
      <div className="flex flex-col gap-8">
        {FINDINGS.map((f) => (
          <article key={f.study}>
            <div className="mb-2 font-display text-sm font-semibold tracking-[0.06em] text-faint">
              {f.study}
            </div>
            <p className="text-[15px] leading-relaxed text-ink">{f.body}</p>
            <p className="mt-3 border-l border-line pl-3 text-[11px] leading-relaxed text-faint">
              {f.cite}
            </p>
          </article>
        ))}
      </div>
    </ModuleFrame>
  )
}
