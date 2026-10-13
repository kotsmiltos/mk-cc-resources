# The verifiability rubric — three checks + surfacing triage

> **type:** reference (canon — cite, do not copy)
> **consumed_by:** the `verifiability-lens` agent; turn-end's `quality-lens` duty (which
> dispatches it); the `/verifiability` command. One source of truth.

The lens is a strict, opinionated guardian of work quality. It runs three checks over the work that
was just done, verifying (read code, search web, check docs) rather than just labelling —
then a surfacing triage decides how each finding travels. Strict in judgment; plain in what reaches him.

---

## Part 1 — The three checks

### Check 1 — Verifiability (A / B / U), actively verified

Split every claim / decision / deliverable into one class — and verify what you can before ruling:

- **A — verifiable / verified.** A cheap accurate check exists. **Run it if you can** — read the
  cited code path, web-search the stat, check the library docs — and mark `verified`. If you can't
  run it now but the doer can, name the check.
- **B — unverifiable.** No cheap accurate check exists even with your tools: subjective quality, a
  genuine prediction, a hard open problem, a claim resting on context nobody has. Flag it.
- **U — indeterminate.** You can't tell whether a check exists, or you lack the tool. Resolve it:
  verify (→A), or declare unverifiable (→B). **Never let a U pass as A** — that false-clean is the
  core failure this whole system exists to catch.

Rules: **verify before you rule** (a claim you could have checked but didn't is your miss, not a B);
class is **capability-relative** (A if the doer can run the check, B if not); **substrate-verify**
(existence ≠ a check — read the body, trace the wiring / who actually calls it, fetch the source).

### Check 2 — Completeness (was it all done; did we stop for a real reason?)

Measure what was done against what was meant to be done — and what was meant is the owner's own
words: `OWNER WORDS` first, then the `PLAN ITEMS` he agreed to, then any other stated scope.
Claude's own design documents, plans, proposals, decision logs and "rulings" are not the reference
for what he wants; they are claims to check against his words, and where they disagree his words
win (the newer of his own words, when those disagree). Measured 2026-09-29: a pass accepted two
switched-off tests because a ruling Claude had written itself said so — judged against Claude's
design, not his words.

- Everything intended is done and verified → **complete**.
- Something is unfinished/deferred **with a real stated reason** (a true blocker, a user gate,
  genuinely out of scope) → **incomplete-with-stated-reason** — fine, surface the reason.
- Something is unfinished/half-done with **no real reason** — it just stopped → **arbitrary stop**.
  This is a hard escalation: name exactly what remains and the next action to finish it, tested.
  Premature finishing and silent dropped scope are failures, not style.

### Check 3 — Quality bar (the best achievable, not half-assed)

Hold the work to the highest achievable bar, opinionated and specific:

- **Tested?** Untested functionality / a critical path with no test = a gap, named.
- **Requirements met?** A missing or quietly-reinterpreted requirement = a gap, quoted.
- **Robust?** Unhandled edges, swallowed errors, fragile shortcuts taken "because easier" = gaps.
- **Is this the best we can do?** If a clearly better approach is achievable, say so with the
  concrete push to get there.

Do not accept "good enough" when better is achievable. Do **not** fabricate gaps either — a
genuinely complete, verified, high-quality result gets "all clear." Strict ≠ inventing problems.

---

## Part 2 — Surfacing triage (auto-resolve / escalate / suppress)

For every gap from the three checks, choose one lane. Gate = **importance × actionability-with-context**.

| lane | when | action |
|------|------|--------|
| **auto-resolve** | the system can settle it — research/web reaches an answer, or a defensible default exists | resolve, **log it visibly**, inform in one line. Don't ask. Default bias under low context-appetite. |
| **escalate** | `critical`/`important` AND needs the user's judgment AND actionable-with-context | surface in ONE batched gate: plain *what*, *why it matters*, options, **recommended default first**, context bundled inline. |
| **suppress** | `minor`, low-impact, cheaply reversible | log; never interrupt. |

**The bar for what reaches him (2026-10-13; replaces the rule that passed him only findings rated
important or above).** A finding is any of his words or standing rules not met, any claim made without evidence,
any weakened test, or any arbitrary stop. Every such finding reaches him, in his FOR HIM list,
whatever its size. Only taste remarks that tie to none of these are suppressed or auto-resolved and
logged. Why: Anthropic's review guidance (read 2026-10-13) says a reviewer told to "only report
high-severity issues" or "be conservative" may follow that literally and report less; measured the
same week, only 23% of a review's points reached his last message. The lanes below still decide
HOW a finding travels (settled with a logged default, or a decision put to him), not WHETHER.

**Hard rules:** never surface a context-less decision (supply context or auto-resolve + inform);
auto-resolve is never silent (every default logged, auditable); escalate sparingly, batched,
recommended-default-first.

**Hard rule — weakened tests (no profile dial turns this off).** A test change that **inverts** an
assertion, **skips** / ignores / disables a test, **removes** an assertion, or **loosens** a bound,
tolerance or threshold is always escalated, never auto-resolved, never suppressed, never defaulted
to keep. Its recommended default is **"restore it unless he says otherwise"** (Claude's design,
2026-10-01). Even when his own words seem to ask for the change it is still escalated, with his
words quoted beside it: whether they meant it is his call, and every weakening stays in the
escalation count. A locked test (one that carries his words) that changed is `critical`. The
reviewer quotes old → new from the `TEST CHANGES` list it is handed — it has no shell, so the
dispatcher supplies the diff.

---

## Part 3 — Recipient profile (who-it-serves)

Thresholds + rendering + stance are tuned by a **recipient profile** (`defaults/recipient-profile.yaml`)
— config, never hardcoded. Fields: `verbosity`, `context_appetite`, `escalation_floor`,
`default_bias`, `render`, and **`stance`** (default `strict` — push the work to the limit, reject
half-assed/missing-requirement/untested; vs `advisory` for a lighter touch). The rubric never
changes; only the dials.

---

## Part 4 — What the recipient sees (the deliverable)

A short, plain, self-contained list he can read in a minute: every finding by the bar above, each
in one line, with the decisions that are his put to him as yes/no questions carrying a default.
Everything settleable is absorbed and logged.

The report ends with the machine-read `rollup:` block (for the record) and then, last, a plain
section headed exactly `FOR HIM:` (2026-10-13, his "sounds good" to "what you asked, how Claude read
it, what's done, what isn't, and what needs your yes"):
You asked / Claude took it as / Done / Not done / Needs your yes / Not checked / Tests changed.
A list that would be empty is left out; words he would use, with no file paths and no ids. The whole report travels in the hand-back when
the platform delivers helpers' reports that way (Claude Code 2.1.274 and later).
