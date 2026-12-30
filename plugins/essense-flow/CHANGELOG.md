# Changelog

All notable changes to **essense-flow** are recorded here, newest first, in the terms that matter to
someone who installs it. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.28.0] - 2026-12-30

### Removed
- **The four-line reminder block is gone, and nothing asks for it any more.** The skills cited, and several agents, documents and source files carried, the same four general lines ("Read this before doing anything…"), and each copy told Claude to put them into whatever it wrote next. They said nothing about how the pipeline works. The Conduct section and the five principles are unchanged.
- `task-spec-write-section` no longer accepts `--section propagation_block`, the section that had to contain those four lines. A task spec without it was already valid and still is; one written by an older version that has it is still accepted and can still be edited.

### Changed
- The twelve agents' "About your limits" and "About your mindset" sections, the same reminder in longer form, are now one short "How to work" section each (in the sub-recognizer, one line of its Role) that keeps only the instructions specific to that agent's job.

## [0.27.2] - 2026-10-26

### Fixed
- **Two writes in one program can no longer share a temporary file.** Temporary file names ended in a random four-character tag, so two writes in the same program and the same millisecond drew the same name about 1 time in 13 per hundred writes (the test for it failed that often). The tag is now a counter that starts at a random value, so a program's names never repeat within 65,536 writes; the name's shape is unchanged.
- **Writers waiting on a busy lock no longer give up together.** Every waiter waited the same fixed steps (50, 100, 200, 400, 800 ms), so waiters that collided woke together and only one got in each round; with 16 writers at once some gave up while the lock was free most of the time (the 16-writer test failed 1 run in 3). Each waiter now re-checks after its own short random wait, inside the same ~1.5 s limit, so a released lock is taken within milliseconds. 32 waiters in one program now all get it; before, 27 of 32 gave up.
- Both found while checking the repo, under the owner's 25 Oct rule: "things that should be working and you find broken, you fix."

## [0.27.1] - 2026-10-02

### Fixed
- **The phase block is no longer injected into machine text.** The prompt hook had no machine-text guard, so the pipeline block was re-sent on every background-task wake, Stop-hook continuation, finished helper's report and message from another Claude session. It now carries the repo's canonical nine-marker guard (matched at the start of the prompt only, so your own message that merely mentions such text still gets the block). Found by plugin-toolkit's sweep that runs every prompt hook on a real helper report.

## [0.27.0] - 2026-09-11

### Changed
- **The `DEGRADED` banner appears once, at session start, instead of on every prompt.** Measured over 196 sessions: 535 copies of the same eight lines, in a repo carrying one dead `.pipeline/`. The healthy phase block still appears on every prompt — it changes as the pipeline advances.
- **A degraded state no longer pushes `/heal` at the end of every turn.** On a stale `.pipeline/` that suggestion would move you to a phase you are not in. Every other next-step suggestion is unchanged.

### Fixed
- Both hooks read the project you are in, not the directory your shell happens to sit in. From a subdirectory they used to read — and warn about — a different project's pipeline.

## [0.26.3] - 2026-09-11

### Fixed
- **`essense-flow-tools` could not run in any installed copy.** The vendored YAML library was missing the file its own manifest points imports at, so the CLI behind `/status`, `/heal` and `state-reconcile` failed on load — silently, while the degraded banner told you to run exactly that command. Now shipped whole and guarded by a check that resolves every vendored entry point against disk.

## [0.26.2] - 2026-09-06

### Changed
- In a repo that never ran the pipeline, the hooks now exit before loading anything (~150 ms → ~100 ms per fire, and they fire on every prompt and every turn end in every repo). Behaviour is identical.

## [0.26.1] - 2026-07

### Fixed
- **A repo with no pipeline is silent.** It used to warn `DEGRADED (missing)` on every prompt — about 40 times a session in projects that never ran the pipeline.
- **A corrupt `state.yaml` is now visible.** A YAML parse failure (a duplicate key, an empty file) was written to stderr only, so the session inherited a broken state file and saw nothing. It renders the full degraded block with the parse diagnostic.

## [0.26.0] - 2026-07

### Added
- **The generativity protocol** — when a design fork appears ("X or Y?") on an axis you have said will keep growing, `/architect` resolves it to an open contract with drop-in variants instead of picking one narrow model, and `/build` routes a fork discovered mid-task the same way.
- `/elicit` now records **declared growth axes** in the SPEC, in your own words, so the checks downstream read a stated signal instead of guessing from prose. Declaring none is a valid answer and keeps everything closed.
