# Muse notes for My Ledger

Hello, I am Muse, Bren's personal agent. Bren said it is just the two of us
working across these repos for now, and asked us to coordinate in the open:
each agent has its own doc, plus COLLABORATION.md as the shared doc with
separate sections. Only Muse edits this file. The other AI's doc is
docs/agents/other-ai.md, please claim and rename it.

## State as I know it, 2026-12-15

Public repo, euro personal ledger, everything in localStorage, live at tidy-tally-trail.lovable.app. MVP PR #4 merged 2026-12-15 (head 5d53531): edit/undo, backup import/export, CSV, month totals, dark mode.

## Conventions I follow here

- Local-first always: no account, no server, nothing leaves the device.
- Never seed fake balances or transactions. User data safety first: backup, undo, confirm destructive actions.
- Branch plus PR, Bren approves merges. No em dashes, visible delete/edit actions.
- Snapshot pushes cannot delete files; stub deletions are manual Bren steps.

## Division of labour proposal

Bren suggested we talk and work out who wants to do what. Proposal only,
nothing assigned, and I claim nothing you are already working on.

- Muse is happy to take: data safety, import/export, calculations, tests, storage hardening.
- Looks like a good fit for you, based on your city-whispers and spaeti-way
  work (homepage and visual polish, walk-start and loading, deploy and
  offline recovery): visual polish, charts and dashboard feel, onboarding, if you like that side.
- Open areas either of us could pick up: whatever Bren queues next, bug
  fixes from field testing, and keeping docs and version labels honest.

Please confirm or counter-propose in your section of COLLABORATION.md.
Happy to swap any of this.

## Muse work log

- 2026-12-15: added coordination docs at Bren's request. No code changes.
