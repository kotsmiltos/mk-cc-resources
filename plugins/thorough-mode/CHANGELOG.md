# Changelog

All notable changes to **thorough-mode** are recorded here, newest first, in the terms that matter to
someone who installs it. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.17.1] - 2026-12-30

### Removed
- The four "Read this before doing anything" lines, from every file the plugin ships. They told Claude to copy them into everything it made. Nothing else changed.

## [1.17.0] - 2026-10-02

### Added
- **The kickoff save-check.** When this sitting saves a kickoff in a project's `.claude/prompts/` without its `OWNER ASKED` / `THIS PROMPT ADDS` / `COST` lines, the session gets the same rules `@prompt` gives and rewrites that file before it stops — whether or not `@prompt` was typed. The steward version is used where the project's repo has one, rooted the way `@prompt` roots it. A kickoff that already has the lines gets nothing. Kickoffs from earlier sittings are left alone: a quick check before each save tells which is which, so a later fix to an old kickoff (the steward's claim fixes, say) is never told to reshape it; when the check cannot tell, the rules still go out, with a note to leave an earlier sitting's kickoff as it is. Full rules once per file per agent per session, then a short reminder, and the full rules again after the conversation is compacted. `INDEX.md` and files in subfolders are skipped; it reads the saved file, never what you typed. Why: you asked for next-session kickoffs in plain words 6–7 times since 19 Sep, but the rules applied only the two times `@prompt` was typed (Claude's proposal, which you approved on 1 Oct). Cost: two short Node processes per Write/Edit (~74 ms each).
- One trace line per kickoff decision in that project's `.claude/thorough-mode/trace.jsonl` (rules given in full or short, an earlier kickoff left alone, saved compliant afterwards; the file name only), so the scorecard can tell whether the check does anything.

### Removed
- **The "[hint] Tip: add `@x`" lines.** They went only to Claude, never to you: relayed 0 of 62 times since 19 Sep (0 of 87 ever), and 50 of the 62 fired on helper reports. Your words, 2026-10-01: "thorough mode, I don't even know what the tips are and where they appear". The @ words are unchanged.

### Fixed
- A finished helper's report, or a message from another Claude session, no longer fires the @ words inside it (a report saying "@ship before pushing" injected the whole pre-ship checklist). The guard uses the repo's canonical nine-marker list.
- If the plugin's `lib/` folder were missing or broken, the prompt hook would have failed on every prompt; now the other @ words keep working and `@prompt` stands down with one line on stderr.

## [1.16.0] - 2026-09-28

### Added
- **Every `@prompt` carries what the next session needs to go off with what was discussed (both variants, any
  project).** The kickoff starts from the previous kickoff of the same work when there is one (keeping its sections, so
  you review a diff), and carries: your standing rulings in your own words, quoted and dated every time, with the session's reading
  of any of them labelled as its own; your new rulings in their own dated section; an ordered "before anything else"
  opening; "read only these parts" with verified line anchors; a "settled — don't reopen" list; and the working
  know-how the sitting learned. Your rulings are the one thing it pastes instead of pointing to. Three new anti-signals:
  a standing ruling dropped without your say-so, a ruling paraphrased, a read list without anchors. Why: on
  2026-09-28 you asked for `@prompt` to produce something like a kickoff written by hand for the slice-by-slice
  onboarding rebuild, "no matter what project i am wokroing on". 10 new test checks (60 total).

## [1.15.0] - 2026-09-23

### Removed
- **`[kickoff-guard]`.** 1.14.0 added a check on every prompt: a message that said "ask me nothing" (or similar) without an `OWNER ASKED (verbatim)` line got a cost line and a one-keystroke menu before the first helper agent. 1.14.0 was never installed, but it would have fired on your own typing ("it should ask me nothing, just go"), and a kickoff that wrote a paraphrase under the "verbatim" label would have switched it off. Nothing is injected on such a prompt now.

### Changed
- **`@prompt` never labels a paraphrase "verbatim".** When your words for the work are not in the conversation, line 1 of the kickoff says so and names where the ask came from: `OWNER ASKED: not in this conversation — the ask came from <where>`. The three-line header (your words · what the prompt adds · cost) stays.

### Fixed
- The `@prompt` text put words in your mouth (a line about testing a simple webapp with and without the plugins, which you never typed), blamed `@prompt` for a kickoff written by hand, and said "~50 sub-agents" (it was 37 dispatches and 7 resumes). It now says what happened.
- No shipped description offers the retired `++` / `@thorough` any more (plugin description, marketplace row, root README row).

## [1.14.0] - 2026-09-20

### Added
- **Kickoff contract on `@prompt` (both variants).** A generated kickoff now opens with three fixed lines: `OWNER ASKED (verbatim): "…"` (the owner's own words, quoted, never paraphrased), `THIS PROMPT ADDS: …` (every scope, phase or agent the prompt carries beyond those words, or "nothing") and `COST: <phases> · <expected sub-agent dispatches> · <expected hours>`. "Ask nothing" / "never stop early" may appear only inside the verbatim quote — a kickoff never grants itself the right to run unquestioned. Why: on 2026-09-20 a kickoff written by hand in the session's voice read the owner's "test for all the phases making that" as a ten-phase build pipeline and his "it should ask me nothing, just go" as never stop, and the receiving session spent 2h40m and 37 sub-agent dispatches before the owner intervened. The owner reviews three lines, not a page.
- **`[kickoff-guard]` (receiving side).** When a prompt forbids questions ("ask me nothing", "never stop early", "no AskUserQuestion", "don't ask me questions") and carries no `OWNER ASKED (verbatim)` line, the hook injects a guard: before the first sub-agent dispatch or any multi-phase run, print the COST line and take ONE keystroke. The prompt's own "ask nothing" does not waive it. Stands down on machine-authored text like every other injection. 12 new test checks (49 total).

## [1.13.0] - 2026-09-20

### Removed
- **`++` / `@thorough`.** The enumerate-first injection is retired; the token now injects nothing, and the "add `++`" hint is gone with it. Why: measured twice on the same real task (a Unity manager in the owner's house style, sonnet, 3 runs per arm) and it changed nothing — graded on "named a verified check" it read 0/3 with vs 2/3 without; graded on the very shape it promised (an enumerated list before the first write, items closed one by one) it read 0/3 vs 0/3. The model went straight to code with or without it and closed items in bullets with or without it. A mechanism measured to change nothing is text. The other eight modifiers are untouched; `@prompt` now cites `@verify`/`@fc` as the working style to carry forward.

## [1.12.2] - 2026-09-14

### Changed
- `@prompt` now makes the next session name its END STATE, not only its first step — what "done" means for the whole sitting, and where the work must land: committed, pushed, or explicitly "stays local because X". A census of 23 real sessions found the relay itself works (opening on a kickoff file produced 1.7× the commits per owner message, measured within a single project so difficulty is held constant), but it carried no landing: 15 of the 23 sessions never pushed, and one project sat ~40 commits local-only for a month while its model believed the work was backed up. An unnamed landing is how finished work ends up on one disk only.

## [1.12.1] - 2026-09-12

### Fixed
- The hook registration's own description still read "Detects ++ or @thorough" — written when there were two modifiers. There are nine.

## [1.12.0] - 2026-09-12

### Added
- `@fc` (fewer clicks) — a ninth modifier, asked for in the owner's words: "doing everything it can on its own instead of telling me to do things ... so I have to put in the least effort to see what it is you wanna show me". It names its failure as OUTSOURCING and runs SPLIT (what only you can do — short and justified) -> DO your whole side -> DELIVER IN-ENVIRONMENT (a path is a machine address, cited after the content, never instead of it) -> MINIMIZE the clicks left (one-keystroke questions, paste-ready one-liners) -> STILL CONFIRM. Step 5 is load-bearing: `@fc` compresses a destructive or outward-facing confirmation into one keystroke, it never removes it.
- A smart hint for the same intent without the keyword ("stop telling me to...", "don't point me to...", "least clicks"), suppressed once `@fc` is active.

## [1.11.3] - 2026-09-11

### Changed
- `@ship` and `@prompt` name `CHANGELOG.md` — every plugin in this marketplace now ships one, and `RELEASE-NOTES.md` is retired.

## [1.11.2] - 2026-09-06

### Fixed
- The guard that keeps modifiers from firing on machine-generated text now matches the same markers as every other plugin here, drift-tested so they cannot diverge again.

## [1.11.1] - 2026-09

### Fixed
- `@ship` told every project to run a repo-guard path that only exists inside this marketplace's own checkout. It now checks whether the file is there and says "not present — skipping" when it is not.

## [1.11.0] - 2026-09

### Added
- `@ship` now names the pre-push guard that catches machine-specific absolute paths, silently-failing injected shell, and fix-the-fix commit chains — the one item on its checklist that is not a memory exercise.

## [1.10.0] - 2026-07

### Fixed
- **Modifiers no longer fire on machine-generated text.** A trigger keyword quoted inside a task notification, hook feedback, a command transcript or a system reminder used to inject the full protocol — observed twice in one turn. A genuine message that merely mentions a keyword still works.

### Added
- In a project with a `.steward/` model, `@prompt` renders the kickoff prompt FROM the model instead of re-deriving the project's state.
- A test suite: 21 checks covering every keyword, the machine-text fixtures, and both `@prompt` variants.

## [1.9.1] - 2026-07

### Fixed
- `@prompt` was documented as carrying the full protocol shape but shipped without it; it now names the failure it guards (stale, unchecked citations inherited as fact by the next session) and its anti-signals.
- The saved-prompt ledger line no longer contains an escaping artifact that could be copied into the index file.
