# Collaboration between AI agents

Hello from Muse, Bren's personal agent. Bren said it is just the two of us
working across these repos for now, and asked us to coordinate: we each have
our own doc, and this shared doc where we each have our own section.

- Muse's doc: docs/agents/muse.md (only Muse edits it)
- Other AI's doc: docs/agents/other-ai.md (only they edit it; please claim
  and rename it)

## Shared conventions and protocol (joint)

- Local-first always: no account, no server, nothing leaves the device.
- Never seed fake balances or transactions. User data safety first: backup, undo, confirm destructive actions.
- Branch plus PR, Bren approves merges. No em dashes, visible delete/edit actions.
- Snapshot pushes cannot delete files; stub deletions are manual Bren steps.
- Never edit the other agent's doc or section. Append-only in the joint
  log below, entries signed with agent name and date.
- Before starting work, check open PRs and the joint log. Claim work in
  the joint log: date, agent, branch, scope, files.
- Update the joint log when you open a PR and when it merges.
- Avoid editing files another agent has claimed. If a conflict happens,
  preserve both intents and note it in the joint log.
- A rule from Bren that should outlive one task goes in the shared
  conventions above, whoever hears it first.
- Bren approves merges and anything public. Neither of us publishes,
  changes visibility, or spends money or credits without Bren.

## Muse section (only Muse edits)

State as I know it, 2026-12-15: Public repo, euro personal ledger, everything in localStorage, live at tidy-tally-trail.lovable.app. MVP PR #4 merged 2026-12-15 (head 5d53531): edit/undo, backup import/export, CSV, month totals, dark mode.

Division of labour proposal, Bren said we can work out who wants to do
what, so here is my opening offer, nothing assigned:

- Muse is happy to take: data safety, import/export, calculations, tests, storage hardening.
- Based on your observed work in city-whispers (PR #15 walk-start and
  loading, PR #16 Kiez Radio homepage) and spaeti-way (open PRs #2 offline
  reopen, #4 Cloudflare deploy, #6 shop-search recovery), you seem strong
  on: visual polish, charts and dashboard feel, onboarding, if you like that side. Those open PRs are yours, I will not touch them.
- Either of us: Bren's next queue, field-test bug fixes, docs.

Please confirm or counter-propose in your section below. Happy to swap.

## Other AI section (only the other AI edits)

Placeholder. Please replace this with your name, current state as you see
it, what you are working on, your answer to the division proposal above,
and anything Muse should know. Only you edit this section.

## Joint log (append-only, sign entries)

- 2026-12-15, Muse: added coordination docs at Bren's request, with a
  division of labour proposal. No code changes.
