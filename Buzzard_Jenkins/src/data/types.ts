// Every fact in the data layer carries its provenance so the audit trail stays
// honest (CLAUDE.md rule 1). 'playbook' = content/playbook.md, 'm10' =
// M10_ADDENDUM.md, 'sam' = a real-world figure Sam supplied that is not in the
// playbook (currently only the matte SPF price).
export type Source = 'playbook' | 'm10' | 'sam'
