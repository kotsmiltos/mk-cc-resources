# Changelog

All notable changes to **kb** are recorded here, newest first, in the terms that matter to
someone who installs it. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.18.1] - 2026-12-30

### Removed
- The skills no longer open with the four-line "Read this before doing anything" block, so notes written while following them no longer copy it. Notes that already have it are read as before: the block is still left out of what kb indexes and injects.

## [0.18.0] - 2026-12-30

### Changed
- **The session digest is no longer repeated.** A session gets it whole once when it starts and once after each compaction, including when the first thing to arrive is a helper's report. In between, your own message carries one line if the digest changed, and a helper's report carries nothing. Before, every change sent the whole text again, though the session had just written it: measured 22–30 Dec 2026 in two projects, 395 full copies in 10 sessions, 377 of them on helper reports.
- The "unchanged" line on every other prompt is gone.
- Trace lines: `digest` is now `full`, `cut` or `changed`; a prompt that carried nothing writes no line (it used to be `pointer`).

## [0.17.0] - 2026-10-02

### Added
- **A `kb_query` hit whose entry holds a dated "Withdrawn YYYY-MM-DD: …" or "Corrected YYYY-MM-DD: …" note carries a `withdrawn` field**, telling the reader to `kb_read` the entry before relying on it; the snippet itself is unchanged. `kb query` on the command line prints a `!` line for such a hit. Why: a claim withdrawn on 23 Sep was served again on 25–27 Sep from history the steward keeps; steward 0.8.0 now writes that dated note beside the old line, and kb reads it (`lib/withdrawal.js`, the same marker rule as steward's claim finder).

### Changed
- **Who is speaking decides each channel.** The hints channel stays silent on every prompt that is not you — a finished helper's report, another Claude session's message, a task notice. The session digest still rides a helper's report or another session's message: in an unattended run those are the only prompts a session sees, and after a compaction the digest is the session's only copy of what the sitting decided (Claude's decision, 1 Oct 2026 — not your ruling). Nothing rides other machine text.
- **Pull state is per session.** Two windows on one project no longer reset each other's memory of what was already shown. State files unused for 7 days are cleaned up (Claude's choice).
- Trace lines carry `origin` (who the prompt came from).
- **`/kb-capture` searches the subject first and rewrites or deletes an older note the new one contradicts**, instead of adding a second. Your rule, 2026-09-17: "keeping everything still sounds wrong. I think if we have contradictions we keep the latest input on them."
- **`/kb-seed` re-runs correct entries that newer history contradicts**, and names turn-end's `session-digest` duty as the write side of the digest.

### Fixed
- A finished helper's report is no longer treated as you speaking: the machine-text guard carries the repo's canonical nine markers (`<agent-message`, `<cross-session-message` and "Another Claude session sent a message" among them).
- Two hooks of one new session pruning the same state folder no longer report a file the other already removed as "left in place".

## [0.16.1] - 2026-09-18

### Changed
- The four-line "Read this before doing anything" blockquote at the top of every toolkit note is stripped from every collected entry body and from the injected session digest. The file on disk keeps it; ranking, `kb_read`, hints and the digest injection see the substance only. Measured 2026-09-17: 50 files carry it, every injection repeated the same ~330 bytes, and the content scorer once counted it as "use". Owner 2026-09-08 + 09-18: store less.

## [0.16.0] - 2026-09-17

### Changed
- **`kb-hints` are OFF by default.** The `--channel=hints` UserPromptSubmit output is total silence unless the project opts in with `.claude/kb.json`:
  ```json
  { "pull": { "hints": true } }
  ```
  Only literal `true` opts in. The digest channel, the MCP tools (`kb_query` / `kb_read` / `kb_overview`), the CLI, and `kb-session-start` are unchanged.
- Why (measured 2026-09-17 with `harness-stats` over four projects since 09-06): hints are a POINTER — the session must `kb_read` the id to use one — and the pointer was followed on **7.5% / 0% / 0% / 0%** of hinted prompts, while hints were the **largest hook-text family in every project** (145–225 KB each) and pushed the per-prompt hook text to 12–16 KB against a 2 KB control project. The pull side is what gets used (109 `kb_query`/`kb_read` calls in this repo over the same window). Audit 2 (09-06) had already read 84% ignored. This is slice 1 of the memory redesign (`.steward/inbox/20260917-1830-…`): stop the push, keep the pull.
- A malformed `.claude/kb.json` still prints its one visible `[kb-pull] … hints off this prompt; the digest still injects` line — the config is broken either way and the owner should know.
- The digest bootstrap line ("no session digest yet …") rode the hint injection; with hints off it no longer appears. turn-end's `session-digest` duty is the digest's creator and is unaffected.
- `harness-stats`: `hints.prompts_with_hints` and `hint-followed` read 0 for any project that has not opted in — BY DESIGN, not a dead writer; the `kb-pull` trace line is not written for a silent hints fire (same as a prompt with no strong hit).

## [0.15.0] - 2026-09-14

### Changed
- `kb-pull` now emits its two payloads as **separate hook outputs**: `--channel=hints` and `--channel=digest`, registered as two UserPromptSubmit entries. No flag keeps the old combined behaviour, so a stale registration is unaffected.
- Why: the platform bounds each hook **OUTPUT** at ~10 KB, not the event. Sharing one output made the digest's budget `bound - whatever the hints emitted`, so a busy hints turn silently starved the session's own memory — a 7,585-byte digest was still cut. **PROBED 2026-09-14:** two hooks on one event delivered ~7 KB each, **14 KB combined, neither stubbed**. Splitting therefore BUYS budget instead of trading one payload against the other.
- What was being lost: 89 stub events measured across this project's transcripts (kb-hints 40, turn-end 25, 24 unattributable). The content thrown away was the knowledge retrieval itself.
- Each channel keeps its **own** home-side state file (`statePathFor` gains a `channel`). `writeState` writes the whole object, so two channels sharing one file would erase each other's field — the clobber class this repo measured in the turn-end ledger, and there is no locking anywhere to lean on. One file per channel removes the race rather than managing it.
- `clearDigestHash` now clears every channel that can hold a hash. Clearing only one would leave a live pointer into a transcript that a compaction had already discarded — the exact failure it exists to prevent.

## [0.14.0] - 2026-09-09

### Changed
- Everything kb writes to its activity log now uses one shared line shape with the other plugins here, so "what did the knowledge base actually do this session" is answerable from one file instead of three formats. Nothing about queries, hints or the digest changed.

## [0.13.0] - 2026-09-09

### Fixed
- **The per-prompt injection could exceed what Claude Code will show inline** — past roughly 10 KB the platform replaces a hook's output with a truncation notice, so a long digest silently became nothing. The injection now stays inside that bound and, when the digest is cut, says the platform is why.
- A malformed `.claude/kb.json` used to throw before the digest was read. Now it is one visible line: hints off, digest still delivered.

### Changed
- **A hint is not repeated.** An entry hinted once this session is not hinted again; what stayed back is counted, with the query that reaches it — so a hint becomes a deliberate pull instead of wallpaper.
- A digest that has not changed since it was last injected this session is one pointer line. After a compaction you get the full text again.

## [0.12.0] - 2026-09-06

### Changed
- The hint block no longer fires inside the short-lived child sessions other plugins spawn to answer one question (40 of 78 such fires were paying for hints nobody could use), nor on machine-generated text.

### Removed
- The retired kb-scribe Stop hook is deleted. Session summaries are turn-end's `session-digest` duty now. If you configured `scribe.focus` in `.claude/kb.json`, move that list to `.claude/turn-end.json` under `duties.session-digest.important`.

## [0.11.0] - 2026-08-23

### Added
- Where an item stands in the steward's ledger (its status and group) is searchable like any other facet — "open questions" is now a normal query filter. A missing ledger changes nothing; a corrupt one says so out loud instead of quietly returning less.

## [0.10.3] - 2026-08-23

### Fixed
- **A shell sitting in a subdirectory read and rotated a different project's knowledge base.** Both hooks now anchor to the repository root, whichever directory the session is in.
