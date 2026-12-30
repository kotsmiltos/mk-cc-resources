# Changelog

All notable changes to **plain** are recorded here, newest first, in the terms that matter to
someone who installs it. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.7.0] - 2026-12-30

### Added
- **Reuse first, easy to change**: your 30 Dec words on what you want from code go into your personal instructions, with a short reading: look for an existing part before writing one, build what was asked plainly, reshape when a second case or a change of direction arrives, keep repeated steps in one place, delete what is replaced, and run `/simplify` before a bigger feature is called finished. "Check my setup" puts it on your other machines.

### Changed
- **The Generalize-First section is retired.** It asked for the general design before the first case and never asked to look for what already exists. "Check my setup" now offers to delete it. It used to accept that section as long as it said it was for code only.

### Removed
- The four "Read this before doing anything" lines, from every how-to and file the plugin ships. They told Claude to copy them into everything it made, and it did.

## [0.6.0] - 2026-12-28

### Added
- **Your 28 Dec words on working side by side** go into your personal instructions with the main-window rule: "What ideally would happen is more parallelization so my requests don't stay back." The main window sorts everything waiting by what it touches and what it needs: the same place is one job, separate things start at once, and only a shared part waits. A numbered list is not an order to work in. One review per finished bunch. The 4-minute rule for helpers travels with it. A machine set up since 22 Dec is brought up to date by "check my setup".

### Changed
- **The note for the next window is no longer a list to work down.** Each job says what it touches and what it waits for, and the next window starts everything that waits for nothing. Before, every note ended with "go step by step".

## [0.5.0] - 2026-12-22

### Added
- **A seventeenth check: how the main window and its helpers work.** Your December words ("this main session will be the brain … it will use workers of opus to do any work necessary") go word for word into your personal instructions, so every project has them and you stop retyping them. After them comes Claude's reading, for the main window only: helpers for long work and none for plain talk or a small edit; one or two things per helper; a brief that carries everything the helper needs; a result checked before you are told; a message to you when there is news. It names no model version: the main window runs on the one you picked.
- **Fresh look: "we have a new model, take a look at what we've been doing".** Say it in words like those; there is no command to remember. Claude reads your own messages (never helpers', notices or command output), groups what you still wait for, checks each against what is really there, reads what you already turned down so it is never offered again, fixes what was agreed and is broken, and answers in a few lines.
- Closing a window also starts on the words you used in December: "prepare to go to the next session", "clear the session and continue work in a new one", "prepare a prompt to kick off the next session".

### Changed
- **Questions make sense on their own.** Each one says what you see or what happens today, what would change, and Claude's guess, so "yes" or a correction is enough. Names from the work are explained or left out, and what you could not know Claude decides and tells you in one line. Several questions are fine when each stands alone; before, the style asked for one. In three December exchanges 11 of 27 questions had come back as "I don't know what you're talking about".
- **Your tests rule carries your 22 Dec words** ("the tests are there to help you understand if you hit the marks, not be obstacles …"). A test whose behaviour was changed on purpose is changed without asking you and told in one line; loosening one to get work past it is still never acceptable. On a machine that already has the rule, "check my setup" brings it up to date where it stands; if you reworded it, you get the line to add instead.

## [0.4.0] - 2026-10-27

### Added
- **Closing a window: kept, cleaned, prepared, and one line to copy.** Asked on 13 Oct: "tbh i care more about how i'll close the session. that is where things needs to be kept, cleaned and prepared. the new kickoff is somethign that the previous session should give me to copy". Built from your answers on 27 Oct: "1 yes, ideally i'd say something shorter though. 4 if i go on ahead the result feed into the new session. 5 i am not sure about this, as long as everyhting useful is kept then ok. the rest is yes".
  - **When:** only when you end the window in your own words; a short "wrap up" is enough. Never on its own.
  - **Kept:** your words and decisions go into the project's own records, the logic map's status is updated, and everything is committed. It pushes only when you say so.
  - **Cleaned:** anything useful is saved first; then the servers, shells and scratch files this window started are stopped or deleted. Older notes, the notes list and memory are left alone.
  - **A review still running** is not waited for and not stopped: it keeps running after /clear, and its findings show up in the next window (turn-end 0.17.0 carries them there).
  - **Prepared:** a short note for the next window, your words first, under 1,500 words, named from the clock. Before you get anything to copy, the note is checked (in the notes folder, its three header lines, under the bound). The reply ends with "Type /clear, then paste this:" (with /reload-plugins first when the window runs older plugins than are installed) and a plain box holding only "Read <the note> first, whole, then do it.", with nothing after it.
  - Measured before building it: copying an opener out of the terminal broke at least 13 times, while a one-line opener you pasted worked 31 of 34 times; notes under 1,500 words started smoothly two times in three, very long ones one in seven.
- The logic-first how-to's window-end step closes the same way.
- **A sixteenth check: your everything-is-your-job rule.** Asked on 25 Oct: "One more thing I want to add like a rule as we have the tests before code. … Is the rule of not being lazy." Your two messages that day go word for word into your personal instructions, right after logic-first, then Claude's reading as working instructions: what was agreed and should be working, found broken while working or broken by Claude's own change, is fixed at its cause before the work is called done; never "not my job" or "for next time"; nothing beyond what you asked, nothing meant for later, no money you have not agreed to. You read the reading on 26 Oct ("These need to be what the instructions are … Generic, that work, and help improve the product.") and said "do it." Like your other two rules, the reviewer judges it on its own.

### Fixed
- **The hook check no longer says "the hook did not run" when started from PowerShell or cmd.** It meant to run your verification-rules hook through Git Bash, as Claude Code does, but asked for any `bash`; from PowerShell or cmd the first one Windows finds is the launcher for Linux on Windows (WSL), which cannot run your hook. It now finds Git Bash beside Git itself (or where `CLAUDE_CODE_GIT_BASH_PATH` points), never by the bare name.

## [0.3.0] - 2026-10-08

### Added
- **`/plain:map-the-logic`: logic first, by component, then tests, then code.** It is the method your twin-game words set on 7 Oct, carried to every project, as you asked on 8 Oct ("let's pull that, see what it is and how we can utilize it here, like the check my setup thing"). Claude uses it by itself whenever you ask for a feature, a change in how something behaves, or a "proper fix":
  - it pulls out your wants in your words and shows them back to you in plain words;
  - it writes the whole logic for itself before any test or code: controllers on top handing values down, one job per part, every part swappable with its numbers in one central place, and results like wheelies or corners left to come out of the parts instead of being coded;
  - it tests first from your words, then builds;
  - it never asks you to review the map;
  - each window ends with the next one's starting note.
  
  The map has a fixed form (`references/map-form.md`) with the same seven sections on every part. In twin-game, the map's layout is what held the rules; a written line alone did not.
- **Check 15, logic before code:** your personal instructions, which every project on the machine loads, carry your five 7 Oct messages word for word and then Claude's reading, which points at the how-to. It is added after your yes, right after your tests-first section. It is found even when quoted or wrapped over lines, and a section you edited yourself is never overwritten.

### Changed
- Check 9 (tests before code) and check 15 now share one piece of code (`lib/his-words-section.js`), so another rule of yours carried this way is a few lines, not a copy. Check 9 says and does exactly what it did before.

## [0.2.0] - 2026-10-02

### Added
- **"check my setup" now sets up the rest of a machine**, as you asked on 1 Oct ("i wanna be able to replicate this setup in my other machines"). Six new lines:
  - **Tests before code:** your personal instructions, which every project on the machine loads, carry your 10 Sep sentence and your 1 Oct "tests were bent to pass. This is unacceptable.", then Claude's reading of them. Added after your yes, inside your Rules part. It is found even when quoted or wrapped over lines.
  - **patterns and reuse-gate stay off** (your 1 Oct "feel free to turn them off"), for you and in the current project.
  - **The second-opinion reviewer is on for you**, and the line says how often it really runs, read from the turn-end you have installed: with turn-end 0.15.0 that is after each of your messages that changed something — what you said yes to on 1 Oct; an older turn-end checks once per sitting, and the line says that instead.
  - **The reviewer in this project:** a separate line, so you can say yes for the machine and no for a project. If the project's settings record that it was switched off on purpose, the change says so, and applying it adds a dated line to that record.
  - **Helper reports reach Claude without your hooks adding text:** a count from this project's sessions of the last week, naming the hooks that still do it. Nothing to type; with no reports yet it says so and never calls that fine.
  - **Windows Terminal** (Windows only): reads Windows' "Default terminal application" setting, so a window Windows hands to Windows Terminal counts. It names a program like herdr when Claude Code runs inside one. Exact steps are given; nothing is changed from here. It is not offered as the fix for pasted text arriving in pieces — that cause is still unknown.

### Fixed
- The verification-rules hook check now tests your hook with the message shapes it really receives (`<agent-message…` from a helper, `<cross-session-message…` from another session). The 24 Sep version tested the saved shape and said "fine" while the hook spoke on 133 of 133 helper reports. The fix writes the full shared list into your hook; on an older hook with no list, it inserts the list right after the line that reads your message. It is offered only when the edited copy passes.
- What the check shows you no longer contains file paths; only a step you would do by hand names its file, from your home folder or the project.
- A plugin installed for this project only is reported as that, not as "not installed".

## [0.1.0] - 2026-09-23

### Added
- **The plain reply style** (`output-styles/plain.md`): short answers in plain words; before long, costly or hard-to-undo work, the first sentence says how your words were read and what it will cost; one plain yes-or-correct question instead of menus; plain names instead of folder labels and symbols; show the thing instead of pointing to a file; "done" means what you will see in your own sessions. The text is the version measured on 2026-09-23 (below), unchanged. `force-for-plugin: true` makes it the active style wherever the plugin is enabled, over a local Concise setting.
- **`/plain:check-setup`**: checks whether the machine it runs on has the rest of your setup, fixes what it can after one yes (every changed file backed up first under `~/.claude/backups/plain-check-setup/`), and gives the exact step for the rest. Eight checks, one file each in `lib/checks/` (add one by adding a file): the style plugin on · plugins from this marketplace up to date, and whether this folder holds unpushed fixes · caveman off · no Co-Authored-By trailer on commits · no generalize-first hook · the verification-rules hook quiet on `++` and on sub-agent hand-backs · personal CLAUDE.md free of `++` and with Generalize-First limited to code · no memory still carrying the rejected "six classes" frame. Runs only when you ask; no hook.
- Why: replayed on six of your real messages and judged blind, 0 of 54 replies passed under the old setup and 29 of 54 under this style; after rewording two lines, 21 of 27 passed on the three messages that had failed (0 of 27 before).
