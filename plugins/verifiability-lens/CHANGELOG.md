# Changelog

All notable changes to **verifiability-lens** are recorded here, newest first, in the terms that matter to
someone who installs it. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.11.1] - 2026-12-30

### Removed
- The four "Read this before doing anything" lines, from every file the plugin ships. They told Claude to copy them into everything it made. Nothing else changed.

## [0.11.0] - 2026-12-22

### Changed
- **The reviewer knows helpers' work.** turn-end 0.18.0 hands it each finished helper job (files, folder, checks, tests first or not); its instructions say what that part is and that most of the work is there.

## [0.10.0] - 2026-10-13

Asked on 13 Oct: "make sure we are also using the proper prompting techniques. educate yourself on the latest best ways to prompt opus 5.5 and see what has been good for me too", and "sounds good" to "a short list from the reviewer … what you asked, how Claude read it, what's done, what isn't, and what needs your yes."

### Changed
- **The reviewer's instructions follow Anthropic's current prompting guidance.** Calm wording instead of capitals and "push hard"; who the report is for and why, first; your words named as the bar to judge against and never as instructions for the reviewer; no reasoning field in the report; under 200 lines (it was about 300).
- **A concrete bar, nothing held back.** A finding is any of your words or standing rules not met, any claim without evidence, any weakened test, any arbitrary stop, and every such finding reaches you whatever its size. The old rule passed you only findings rated important or above; Anthropic's review guidance says such a rule makes a reviewer report less, and only 23% of a review's points were reaching your last message.
- **FOR HIM is a short list:** You asked / Claude took it as / Done / Not done / Needs your yes / Not checked / Tests changed. "Claude took it as" says how the work read your words ("as you said" when nothing was read into them); each "Needs your yes" point is a yes/no question with the reviewer's default; an empty list is left out. The machine-read rollup is unchanged.
- It reads its brief from the file turn-end 0.17.0 writes, and says so first if it cannot.

## [0.9.0] - 2026-10-08

### Added
- **Your standing rules are judged, not just seen.** The reviewer already had your personal instructions in front of it; on 8 Oct, 39 of 39 reviews in one of your projects did. Nothing told it to check them. It now judges each "(his words)" rule (tests before code, logic before code, any you add) as kept, broken or cannot tell, and says what shows it. A broken rule is an escalation and that point of the request is not done; its default is to put the rule's step back in front of the work. "Cannot tell" is never reported as kept, and in FOR HIM each broken rule is one plain line under Not done. turn-end 0.16.0 hands it the rules by name with the facts the record has; without that part of the brief, it judges whichever such sections it finds in its instructions and says the part was not handed.

## [0.8.0] - 2026-10-02

### Fixed
- **Reviews are counted again.** Since Claude Code 2.1.274 (first seen 2026-09-17) a background helper delivers its report in a SubagentHandback tool call, and its last plain text is an undelivered afterword. The recorder read only the afterword, so every review since was logged `unparsed` with no counts (22 of 22). It now reads every hand-back from the agent's transcript, newest first, then the final text, and keeps the first that carries the rollup. Replaying the 22 real reviews gives 22/22 parsed.
- A short follow-up hand-back no longer hides the report.
- A comma inside a quoted list item no longer counts as two items; lists after the rollup's closing fence are no longer counted; a `rollup:` label followed by a fenced block parses.
- `/verifiability` addresses the agent by the id that works (`verifiability-lens:verifiability-lens`).
- The agent-file checks work on a Windows (CRLF) checkout.

### Added
- Trace fields `rollup_source` (handback / final_text / none), `handback_bytes` (all hand-backs summed) and `for_him`.
- One extra sample per new rollup source per project, holding the rollup block the parser read, with every machine path replaced by `<path>`.

### Changed
- **The reviewer judges the work against your words**, handed to it as OWNER WORDS together with the plan items, what changed, what ran and the test changes (turn-end 0.15.0 sends these). Claude's own design documents are not the reference, and Claude-written text you pasted counts as Claude's design.
- **Every test that was flipped, switched off, removed or loosened is ALWAYS flagged to you**, with the default "restore it unless you say otherwise"; where your words seem to ask for the change, they are quoted beside it so you can confirm in one word.
- **Its report ends with a plain FOR HIM: section** of five short lists — Done / Not done / Claimed without a check / Tests changed / What may confuse you — after the machine-readable rollup, and the whole report goes in the hand-back. A section the dispatcher marked `none` is not mentioned; one it never sent costs one plain line about what could not be checked.
- What you will notice with turn-end: lens lines carry real counts again, so turn-end's "restate the answer in full" ask comes back after a review that refuted claims, and the acted-on lens numbers reappear in harness-stats.

## [0.7.0] - 2026-09-11

### Fixed
- **A review that never ran no longer looks like a clean one.** One dispatch in 13 came back as nothing but "You've hit your session limit" — 61 characters. The lens read no code, the turn went unchecked, and nothing said so. Such a dispatch is now recorded as `aborted` and surfaced as an explicit UNCHECKED warning at the end of the turn.
- The judgement is made on substrate (no verdict block AND too little work to have produced one), not on a list of platform error strings, and it is deliberately conservative: a short verdict backed by real work still counts as a verdict, because mislabelling one would hide a finding.

## [0.6.0] - 2026-09-09

### Added
- **Every dispatch now leaves a record** — one line per run with the model, duration, cost, what it verified and what it refuted, and how many items it escalated. Before this, 27 dispatches had produced zero telemetry: there was no way to say whether the lens was doing anything.

### Notes
- The recorder never blocks and never speaks; automatic firing remains turn-end's `quality-lens` duty. The plugin carries this one hook, so install it standalone.

## [0.5.1] - 2026-09-06

### Removed
- The Stop hook retired in 0.5.0 and its tests are deleted, and the docs no longer describe it as live. Contract tests over the shipped files replace them.

## [0.5.0] - 2026-07-27

### Changed
- **This plugin no longer carries a Stop hook.** Automatic firing comes from the `quality-lens` duty in the turn-end plugin. The agent, the rubric, the recipient profile and `/verifiability` are unchanged.
- Severity is now **advise** rather than block, because a fire count does not tell a pass that is still finding real defects from one repairing its own earlier remarks. Set `severity: "block"` in `.claude/turn-end.json` if you want it enforced.

### Fixed
- The old "fire exactly once" guard bounded consecutive blocks, not total fires — simulated over ten work turns it fired five times, unbounded — and it keyed on the text of a turn, so it never recognised the same request twice.

## [0.4.0] - 2026-07

### Added
- **Per-project profiles**: drop a tuned copy at `<project>/.claude/verifiability-lens/profile.yaml`, with an optional `focus:` list defining what "best achievable" means here. Ready-made presets ship for game projects, plugin repos and research/data work.

### Changed
- The profile is read once per dispatch instead of once per item (up to 90 re-reads were measured in a single session).
