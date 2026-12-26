# Docs — how they're organised

Three roles, split by tense, so no two docs describe the same thing:

| File / folder | Tense | Answers | Rule |
|---|---|---|---|
| [`spec.md`](spec.md) | present | What the game is and how it should behave | Living; keep it true to the current build |
| [`progress.md`](progress.md) | past | What shipped, and when | **Append-only**; one `##` per phase, newest at the bottom; never rewrite a past entry |
| [`design/`](design) | future | Raw intent, briefs, and the forward plan for work not yet done | Disposable; a brief folds into `spec.md` once built, a plan is retired when its initiative lands |

So: finished work is logged in `progress.md`, **not** re-described in a plan;
`spec.md` never carries dates or "done" logs; `design/` never pretends work is
finished.

`design/` currently holds the feature briefs (`campaign.md`, `star-map.md`,
`solar-systems.md`), the campaign roadmap (`campaign-plan.md`), feature
design notes (`rendezvous-orders.md`) and the screen/flow proposal
(`game-flow.md`).

Pre-campaign game history (v1–v14) lives in the change-history comment at the
top of [`../the-lost-fleet.html`](../the-lost-fleet.html).
