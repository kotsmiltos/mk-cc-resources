# plain — plugin notes

The owner's ask (2026-09-23, verbatim): "prepare what we discussed in my marketpace and a skill
that checks if what we want for the ideal set up is working and if not it does what it can and
give guidance for the user to do it themselves" — and "i wanna add it to my other machines at
least". The name `plain` and the check list are Claude's proposal, carried by that sitting's
kickoff.

## Layout

```
output-styles/plain.md   # THE MEASURED TEXT, unchanged except `force-for-plugin: true` in the
                         #   frontmatter. Do not edit the body without re-measuring: the replay
                         #   (6 real messages, blind-judged) scored 0/54 before, 29/54 with it,
                         #   21/27 on the three failing messages after two lines were reworded.
                         #   Point 3 (questions) was replaced 2026-12-22 on his yes: the scores
                         #   above are the text before it. Point 3 alone, measured that day: the same twelve raw notes, two fresh Opus writers
                         #   per version; questions that stand alone (Claude's judging): new 16 of 17,
                         #   old about 18 of 24; the new ones also decided the technical ones themselves.
                         #   force-for-plugin was TESTED 2026-09-23 with --plugin-dir: the
                         #   session's instructions carried the style and not "Concise Style
                         #   Active"; the stream-json init line still says the SETTING — never
                         #   use that line as the check.
skills/check-setup/      # runs bin/check-setup.js, shows the result in plain words, ONE yes, then
                         #   --apply; permission-guard refusals become the manual step
skills/map-the-logic/    # (0.3.0) his 7 Oct twin-game method as a how-to: wants in his words, the
                         #   logic by component FOR CLAUDE before any test or code (C0 hierarchy:
                         #   controllers → actuators → parts that answer → readers + central places),
                         #   one card per part with SEVEN fixed sections, results never coded, tests
                         #   first, never handed to him to review, next window's starting note.
                         #   references/map-form.md = the form. Every quote marked (his, date) must be
                         #   word for word in check 15's section (tests/map-the-logic.test.js).
                         #   Why a form and not a line: in twin-game his 26 Sep "emergent, not rules"
                         #   memory line was there and the 7 Oct session still split by outcomes;
                         #   the map's layout by component is what held.
skills/close/            # (0.4.0) model-invoked (also /close) ONLY when he ends a window in his words, a
                         #   short "wrap up" included: kept (his words + decisions into the project's
                         #   own records, map status, commit; push only on his word), a review still
                         #   running never waited for or stopped (it reports into the next window), cleaned
                         #   (useful things saved first; only what this window started), the note in the
                         #   form of references/note-form.md into .claude/prompts/ under the stamp
                         #   `start` printed; the reply ends with exactly what `end` printed
bin/close.js             # (0.4.0) `start` (the clock stamp + the exact `end` command, via the skill's `!`
                         #   line) | `end <note>` (note check; then the paste line — the reload variant
                         #   when turn-end's newest running record says stale — and a plain box holding
                         #   only "Read <note> first, whole, then do it."; a bad note → what to fix, exit 1)
lib/close/               # constants (every name, number and fixed line), note (the K5 check: in the
                         #   folder, three header lines in order, word bound), stale (turn-end's
                         #   running/<window>.json)
skills/fresh-look/       # (0.5.0) starts on his words ("we have a new model, take a look …"): his messages,
                         #   then what he turned down, each open ask checked against what is really there
bin/his-messages.js      # (0.5.0) his own messages for this project (--all, --since); reads only
lib/his-messages.js      # whose a record is (sender first, text last; script sessions out), keys redacted,
                         #   long pastes cut. The marker list is check 06's, never a second copy
bin/check-setup.js       # CLI: one JSON line per check; --apply <ids>; --home/--cwd for tests
lib/runner.js            # loads lib/checks/*.js in file order — THE extension surface; contract
                         #   at the top; a throwing check becomes "could not check", never a pass
lib/his-words-section.js # (0.3.0) one of his rules in his words in his personal CLAUDE.md, built
                         #   from a spec (heading, sentence, quotes, plain labels): 09, 15, 16, 17
                         #   and 18 are its users; a new rule = a new spec file. `added` (0.5.0) = words
                         #   that joined a section later: a section exactly as shipped before is replaced
                         #   where it stands, one he reworded only gets the missing line as a manual step
lib/checks/NN-*.js       # one check each (18; 16 = everything-is-your-job, 17 = the main window and its helpers, 18 = reuse and change); a fix is offered only when the fixed state passes the
                         #   same check (06 runs the edited hook from a temp copy; 07, 09 and 15 re-run
                         #   their predicate on the edited text; 11/12 only when every problem found
                         #   is fixable) — otherwise exact manual steps. 13 and 14 never fix.
                         #   06 judges BEHAVIOUR on REAL prompt shapes (lib/samples/), holds the shared
                         #   MACHINE_TEXT_MARKERS (repo-guard keeps it identical to the hooks') and, on a
                         #   hook with no list, inserts it after the one line that reads the prompt.
                         #   11 = the reviewer for HIM, with the timing READ from the installed turn-end
                         #   duty (span), never assumed; 12 = this project; split so one yes can take one.
                         #   14 reads the Windows default-terminal setting (a handed-over window never
                         #   gets WT_SESSION — microsoft/terminal#13006).
lib/samples/helper-prompts.json  # the REAL hand-back hook prompt + a real-shaped cross-session prompt
lib/transcripts.js       # read-only transcript readers for check 13; counts and hook names only
lib/windows.js           # read-only `reg query` reader (exit code only, never the localised message);
                         #   gitBashPath() for check 06: CLAUDE_CODE_GIT_BASH_PATH, else the bash beside
                         #   the first git.exe on PATH — NEVER bare `bash` (from PowerShell/cmd that is
                         #   System32's WSL launcher; measured 2026-10-28, 5 suites red, check 06 null)
lib/env.js               # paths from the home folder, the project root and the plugin's own location
                         #   only; shownPath() names a file for a manual step from ~ or the project;
                         #   platform / env vars / clock / OS release / registry reader injectable
lib/edit.js              # every write/delete backs the original up first (first copy wins)
tests/check-setup.test.js              # the original eight checks on fixture homes
tests/verification-hook-real-shapes.test.js  # check 06 vs his REAL 24 Sep hook + REAL hand-back
tests/verification-hook-insert.test.js # check 06 on a hook with no list (the pre-09-06 shape)
tests/replicate-setup.test.js          # checks 09/10/11, the registry, one yes for every fix
tests/reviewer.test.js                 # checks 11 + 12: timing, force-on, project-only installs, records
tests/helper-reports.test.js           # check 13 over real record shapes
tests/windows-terminal.test.js         # check 14 on every default-terminal setting
tests/git-bash.test.js                 # which bash is Git Bash; check 06 with PowerShell's PATH order
tests/shown-text.test.js               # no path in what he reads; wrapped tests-first sentence
tests/logic-first.test.js              # check 15 on his file's real shape, wrapped, edited, CRLF, one yes
tests/map-the-logic.test.js            # the how-to + its form: his rules, the seven sections, his quotes
tests/close.test.js                    # closing: note check, stale line, `end`'s box, the skill's steps,
                                       #   /next gone from everything the plugin ships
tests/everything-your-job.test.js      # check 16
tests/main-window-helpers.test.js      # check 17: his words, the reading for the main window only
tests/reuse-and-change.test.js         # check 18, and the swap with check 7 in one yes
tests/questions-cold.test.js           # the style's third point and the style's size
tests/fresh-look.test.js               # whose messages are listed, on fixture sessions; the how-to
tests/helpers/machine.js # shared fixture homes (not a suite); HOME/USERPROFILE sentinel stays empty
```

## Rules

- No hook, ever. It runs only when he asks.
- Nothing personal in the code: no user name, no absolute path. The one fixed string is the
  public marketplace source, used only in the not-installed guidance.
- Check 6 RUNS his registered hook command with the REAL prompt shapes a hook receives (never the
  transcript's saved form; the 24 Sep version sampled that form and passed a hook that spoke on 133
  of 133 helper reports); it never edits in place without his yes. Check 13 prints counts and hook
  names only. `found`/`fix` never carry a file path (his 2026-09-08 "this cannot be poitning me to
  files"); a manual step names its file from ~ or the project only.
- 0.2.0 (2026-10-02) widens the check to the rest of his setup, from his 1 Oct ask, verbatim: "i
  wanna be able to replicate this setup in my other machines". Check 11 loads the INSTALLED
  turn-end's `lib/duties/quality-lens.js` to read `id` and `span` — a deliberate dependency on
  another plugin's internals, so it reports behaviour, not switches; an unreadable duty is null
  ("could not tell"), never fine. With turn-end 0.15.0 installed it reports a review after each of
  his messages that changed something.
- 0.3.0 (2026-10-08) carries his twin-game method to every project, from his 8 Oct asks, verbatim:
  "let's pull that, see what it is and how we can utilize it here, like the check my setup thing"
  and "assume that this is just going to be me replicating my setup for this machine or the
  specific proejct to other projects or machines". Check 15's quotes were each checked word for
  word against that day's twin-game session records; never reword them. Putting the how-to in
  plain (not a new plugin) is Claude's choice: nothing new to install or remember.
- 0.4.0 (2026-10-27) adds the closing, from his 13 Oct words, verbatim: "tbh i care more about how
  i'll close the session. that is where things needs to be kept, cleaned and prepared. the new
  kickoff is somethign that the previous session should give me to copy", and his 27 Oct answers to
  Claude's 15 questions: "1 yes, ideally i'd say something shorter though. 4 if i go on ahead the
  result feed into the new session. 5 i am not sure about this, as long as everyhting useful is kept
  then ok. the rest is yes". Logic in the repo's docs/logic-map.md Part 4 (K0–K6). It replaces
  /next (built 13 Oct from Claude's misreading, never pushed; his yes to question 10 took it out
  completely). The note is saved under .claude/prompts/ (a bare `-p` window without his settings
  blocks writes there; his own windows wrote 45 of 45 notes there in 30 days). Testing a typed
  `/close` from Git Bash needs MSYS_NO_PATHCONV=1, or the shell turns it into a folder path.
- 0.5.0 (2026-12-22): his "sounds good lets do it" to Claude's review of his habits. Logic in the
  repo's docs/logic-map.md Part 5 (H7–H10). Measured that day: 11 of 27 of Claude's numbered
  questions in three December exchanges came back as not understood; he had typed the
  main-window-and-helpers setup out in five projects. Every quote in checks 09 and 17 was checked
  word for word against the session records; never reword them.
- 0.6.0 (2026-12-28): his words on working side by side (check 17, `added`), and a next-window note
  that is sorted, not a queue. Logic in the repo's docs/logic-map.md, H11.
- 0.7.0 (2026-12-30): check 18 takes the place of the Generalize-First section, on his "do it". Check 7
  drops that section up to the next heading of ANY level: its first version followed the outline and would
  have taken the smaller-headed rules after it along (the fixture lost 72 lines). Four fresh sessions, two
  with none of his instructions, had each said to replace the rule, naming the same points.
- Not in the mk-cc-all bundle: the bundle carries skills only and would drop the output style.
