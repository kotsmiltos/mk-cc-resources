# mk-cc-resources — Codebase Snapshot

> Claude Code plugin marketplace: skills distributed as installable plugins.

@PROJECT.md

The page above is the project's ONE live record (the owner's `subtract`, 2026-09-18): where we
are, what is next with each item's check and whose it is, open decisions. Rewrite it WHOLE at the
end of a sitting, after the answer to him, in words he can read: his words quoted where he gave
them, anything Claude proposes marked as Claude's. When he corrects what one of his words meant,
the page says so in his words and drops what it contradicted. A decision with its why is one dated
line in `DECISIONS.md`. Answer "where are we" from it.

Deep per-plugin notes live in `plugins/<name>/CLAUDE.md` — loaded automatically when working
under that plugin's directory. This root file is orientation + the rules that apply repo-wide.

## Architecture

`.claude-plugin/marketplace.json` lists every plugin. `.claude-plugin/plugin.json` is the
`mk-cc-all` bundle: it points at skills inside `plugins/`, so nothing is duplicated, and it
carries skills only. A plugin that needs hooks, an MCP server or data files is installed on its
own. What changed in each version is in `plugins/<name>/CHANGELOG.md`; how a plugin works and
why is in its `CLAUDE.md`, or its `README.md` where it has none.

| Plugin | What it is |
|---|---|
| essense-flow | Multi-phase AI development pipeline; `bin/essense-flow-tools.cjs` is the single gateway for state changes |
| essense-autopilot | Stop hook that moves essense-flow from phase to phase |
| session-lifecycle | Handoff / resume / claude-md-sync / retro / meta-review (table below) |
| plugin-toolkit | Skills and repo gates for working ON plugins (table below) |
| schema-scout | Python CLI that explores the schema of data files |
| thorough-mode | The `@` words (`@ship`, `@debug`, `@prompt` …), hooks only, plus the kickoff save-check |
| project-note-tracker | Question and bug tracker with an Excel backend |
| alert-sounds | Sound and visual alerts |
| statusline | Status bar; extend it by dropping a function into `SEGMENTS` |
| verifiability-lens | The second-opinion reviewer. It has no Stop hook of its own: turn-end's quality-lens duty sends it |
| reuse-gate | Reuse-first reminder on the first source write; off unless switched on |
| plain | The owner's reply style, his setup check, and the close / fresh-look / map-the-logic skills. Not in the bundle |
| steward | Keeps a living model of a project in `.steward/`, recomputed on each input. Not in the bundle |
| turn-end | The one end-of-turn check. Other plugins add duties to it instead of a blocking Stop hook of their own (essense-autopilot is the exception) |
| prism | Panel of one-perspective agents, compiled into one plan |
| elicit | Brainstorms a vision to completion; writes only a `.steward/inbox/` capture |
| patterns | Design-pattern menu and pre-code check; advisory only. Not in the bundle, which would strip its `catalog/` |
| kb | Queryable project knowledge base: MCP tools, CLI, skills, two hooks |

Benched plugins (miltiaze, ladder-build, architect, mk-flow, safe-commit, project-structure, repo-audit) preserved on `archive/benched-plugins` branch.

## Session Lifecycle

| Skill | Trigger | Notes |
|-------|---------|-------|
| `/handoff` | Session end | Append-only history: permanent `.claude/handoffs/handoff-<ts>.md` + `INDEX.md` ledger, `.claude/handoff.md` latest-alias. Critical Context is quality-gated: ≥1 rejected approach/gotcha/constraint with its why, or a reasoned "none". Triggers `/claude-md-sync` if stale. |
| `/resume` | Session start | Reads the alias, validates branch/pipeline state, reports discrepancies; **preserves** the handoffs history. |
| `/claude-md-sync` | After changes | Proposes CLAUDE.md edits from git diff; per-section approval. |
| `/retro` | After sprint/session | Metrics-driven; gaps before strengths. |
| `/meta-review` | Periodically | Diagnoses session friction. Diagnostic only. |

## Plugin Toolkit

Skills for working ON plugins (one-liners in the tree above; detail in
`plugins/plugin-toolkit/CLAUDE.md`), plus five repo-level gates run from the toolkit dir:

| Gate | When | One verdict |
|------|------|-------------|
| `node plugins/plugin-toolkit/bin/repo-guard.js` **from the REPO ROOT** | Before a push, or when a defect class keeps coming back | Every registered detector over tracked files + git history in ONE snapshot: leaked machine paths, silenced shell failures, fix-the-fix commit chains. Exit 1 on blocking findings. **Root cwd REQUIRED** (measured 2026-08-27: run from the toolkit dir it scans ONLY plugin-toolkit — 8 findings elsewhere sat invisible since 08-23 — and the allowlist's repo-relative paths stop matching). Read the exit code directly, never after a pipe. |
| `node bin/test-all.js --root <REPO ROOT>` | Before a push, or when "is the repo green?" is answerable only from memory | Every suite in every plugin, discovery by shape (a new suite is covered the day it lands); names units shipping no suite; a suite that exits 0 while printing failures is SUSPECT, never green. Exit 1 on any red/suspect/could-not-run. **`--root` is REQUIRED from the toolkit dir** — without it discovery defaults to cwd and silently sweeps ONLY plugin-toolkit (measured 2026-08-23: 764 checks reported vs 1723 real; the historical "764 green" gate records were toolkit-scoped, not repo-wide). **1.14.0 fixed the counter itself**: it matched node:test's old `# pass N` marker, so on node 22+ (`ℹ pass N`) every node-file suite counted ZERO — the total could not move when tests were added OR removed. Current honest baseline (2026-10-02): **112 suites, 3953 checks, 0 skipped** — all green except, intermittently, `essense-flow:test/run-all.cjs`, whose `AC-3 100 tight-loop invocations yield 100 distinct names` is a random-name collision its own comment estimates at ~7.6% per run (red in 2 of 3 full sweeps that day, green alone). 1.24.0 stopped a check NAME reading "N skipped" from counting as skips. |
| `node bin/registry-check.js --root <REPO ROOT>` | Before a push, or after any version change | Verifies the CLAIMS marketplace/bundle/doc tables make about the repo against disk — checks, never generates. Exit 1 on drift. **8 claim sources since 1.14.0**: `plugin-docs` is new — every plugin must have a README, a CHANGELOG whose NEWEST entry is the shipped version (the doc half of the version-pin law), and a marketplace description ≤200 chars (that text is what `/plugin` prints at install; turn-end's was 9,879). `doc-version` now reads a LINKED plugin name and a version in any cell, and sweeps `plugins/*/README.md` + `CHANGELOG.md` as well as the root docs. (`--root` required from the toolkit dir — without it the marketplace read fails loudly.) |
| `node plugins/plugin-toolkit/bin/harness-stats.js --root .` (1.12.0) | "Does it do anything?" — after a ship, before retiring a mechanism, on every model release (harness §5 strip rule) | The SCORECARD: 14 drop-in metric sources over `.claude/*/trace.jsonl`, `checks.jsonl`, the project's transcripts, the install ledger — hook bytes per prompt, hints followed, nudges/blocks, judge cost + agreement, tail bytes, acted-on (per surfacing KIND since 0.10.0), note-uptake (notes SUPPLIED vs notes the answer USED - content-scored, because the file-open question read 0% where real uptake was 68%), lens lines per dispatch, spawns, running≠installed. A source declaring `writer` + `vintage` makes the runner name the install date, so a zero from an uninstalled writer is not mistaken for a dead mechanism. Prints IN the session with drift vs the audit-2 baselines; a declared key that comes back absent is NAMED. `--until <audit mtime>` reproduces audit 2 at +0.0%. `--line` prints the five-key `[instr]` form (owner delegated the pick 2026-09-10; re-picked 2026-09-11 to lead with `uptake.used_pct` and carry NO byte count, per the quality-over-cost ruling → shipped default in `defaults/harness-stats.json`; a project overrides it in `.claude/harness-stats.json`). Exit 0 always (a report), 2 cannot run. |

| `node plugins/plugin-toolkit/bin/plugin-eval.js --root .` (1.20.0) | "Is the owner better off WITH it?" — **only when the owner asks for a run**, after telling him how many sessions it starts and what it will cost. Never as a routine step after a ship. | The with/without table, one per plugin that ships `evals/`: `claude plugin eval --ablation with-without` (3 runs/arm, the agent on opus, the judge on sonnet, `--max-cost-usd` per run — checked only before each run starts, so it is not a total cap; report kept local), WITH / W/OUT / Δ / seconds per case plus which of the three wants moved (progress captured · decisions honoured · verified done). Real, paid `claude` sessions on his credential — `--dry-run` first. Cases: `deepwell` in kb, patterns, steward, thorough-mode, turn-end (one each): a bare call starts 30 opus sessions (5 cases × 2 arms × 3 runs); the 2026-09-20 run of exactly that cost about $167. Windows: no Bash in cases; scaffold seeds each cwd from `fixtures/`. Exit 0 always (a report), 2 cannot run. |

**code-glossary scope limit (measured 2026-07-28):** `runner coupling` and cross-file clustering
assume ONE codebase whose modules genuinely import each other — run across this marketplace of
independently-installed plugins they mislead (phantom cross-plugin coupling; extraction proposals
that would pin separately-versioned plugins to each other). Run per-plugin, or apply
package-boundary judgement; see `.claude/kb/captures/20260728-0430-cross-plugin-duplication-is-correct-do-not-extract.md`.

Composition: `@ship` references `/version-bump` + `/docs-audit`. `/code-glossary`'s engine powers
essense-flow's `/organize` (spec mode) + `/glossary` (code mode); GLOSSARY.yaml is the input
contract `/dry-refactor` consumes.

## Cross-Reference Patterns

When changing files that follow these patterns, CHECK the related files for consistency.

| Pattern | When Triggered | Check These | Why |
|---------|---------------|-------------|-----|
| Plugin layout | Changing FORMAT of plugin.json | All `plugins/*/.claude-plugin/plugin.json` | All plugins must use same metadata format |
| SKILL.md convention | Changing section structure (XML tags, frontmatter fields) | All `plugins/*/skills/*/SKILL.md` | Shared convention across all skills |
| Marketplace registry | Adding, removing, or renaming a plugin | `.claude-plugin/marketplace.json` | Must list every plugin in `plugins/` |
| mk-cc-all bundle | Adding a new bundled plugin | `.claude-plugin/plugin.json` skills array + description | Bundle must reference new skills path |
| Workflow routing | Adding a workflow file to a skill | The skill's SKILL.md `<routing>` section | Routing table must reference new workflow |
| essense-flow hooks | Adding/changing context injection | `plugins/essense-flow/hooks/` | All 4 hooks must stay consistent |
| Session-lifecycle interop | Changing handoff output format | `plugins/session-lifecycle/skills/resume/SKILL.md` | Resume reads what handoff writes |
| Plugin CLAUDE.md notes | Changing a plugin's behavior/shape | `plugins/<name>/CLAUDE.md` | Deep notes live with the plugin; root stays orientation-only |
| Plugin docs | Bumping a version, or adding a plugin | `plugins/<name>/CHANGELOG.md` + `README.md`, and the marketplace row's `description` | registry-check's `plugin-docs` claim fails the run without a README, without a changelog entry for the shipped version, or on a description over 200 chars |
| Root README catalog | Adding a plugin, or bumping one | `README.md` catalog row (link form: `| [name](plugins/name/README.md) | B | x.y.z |`) | `doc-version` checks the row against `plugin.json`; `B` marks bundle membership and must match `.claude-plugin/plugin.json` skills[] |

## Conventions

- **Skill definitions** use YAML frontmatter + XML-like section tags (`<objective>`, `<context>`, `<instructions>`)
- **Named constants** over magic numbers (thresholds in `analyzer.py`)
- **All paths** normalized to forward slashes (Windows compatibility)
- **Metadata convention** — pipeline template outputs include a blockquote metadata block as first content. Core fields: `type`, `output_path`, `key_decisions`, `open_questions`. Format: `> **field_name:** value`
- **Release docs** — each plugin ships `CHANGELOG.md` (Keep a Changelog: `## [x.y.z] - date` + Added/Changed/Fixed, written for whoever INSTALLS it) and a `README.md`; both are enforced by registry-check's `plugin-docs` claim. `RELEASE-NOTES.md` is RETIRED (2026-09-11) — entries older than the five most recent live verbatim in `design/notes/<plugin>-history.md`, and `/version-bump` writes the changelog entry.
- **Session artifacts** — handoff writes an append-only history: a permanent `.claude/handoffs/handoff-<ts>.md` per run + a newest-first `.claude/handoffs/INDEX.md` ledger, with `.claude/handoff.md` kept as the latest-alias `/resume` reads (resume preserves the history, never truncates). `@prompt` (thorough-mode) likewise saves each generated kickoff prompt to `.claude/prompts/` + `INDEX.md`. retro writes to `.planning/retros/` or `.claude/retros/`
