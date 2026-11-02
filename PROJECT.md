# mk-cc-resources — the page

Rewritten whole at the end of a sitting, after the answer to him, in words he can read. His words
are quoted; anything Claude proposes is marked as Claude's. History lives in git and `DECISIONS.md`.

## What this is

His Claude Code plugins. His words (2026-09-17): "i just want a good way to chat into claude freely
and have my vision made and progress captured." Public repo; built first for his own projects.

## His rules (his words; the newer one wins)

- "keeping everything still sounds wrong. I think if we have contradictions we keep the latest input on them." (09-17)
- "if you just add the line somewhere, you're not gonna respect it." (07-21) and "trying to gate this is a lost cause" (09-21). Claude's reading: mechanisms go on plumbing (installs, settings, file writes), never on understanding him.
- "we go for quality, not necessarily speed" (08-23, said when a 46-second wait was proposed to be cut).
- "The engine works through the inbox without me — that is totally false. This can never happen." (07-21) For test runs he sets up: "the sessions don't come back, you don't interfere, we just let them ahve a go" (09-20).
- "this cannot be poitning me to files. it needs to be giving me eveyrhting i need in a digestible manner within this environment" (09-08)
- "not just numbers but in general not speaking and doing things in my voice" (07-27)
- "ask me for things you are assuming dude this needs to be an always thing, you need to be asking for these so taht we can have clear communication, not take it and run." (10-14)
- His three standing rules live in his personal instructions, each in his words: tests before code (09-10, 10-01), logic before code (10-07), everything is your job (10-25).
- Nothing personal in shipped files (his global rule; `repo-guard` checks it).

## Where we are (2026-11-02)

- **2 Nov, the solution, from eight months.** After the five-week review his words were: "i was
  hoping for solutions. you read only the recent stuff. i have been using claude for 8 months now.
  you know what it is i wanna build with this plugin and you know what i overall value and my vision
  for my workflow with claude." Claude read all 8,551 prompts he typed since 15 Feb (Claude Code's
  prompt history; full conversations only go back to 28 Sep), the memory of ~30 projects, this repo's
  history and its earlier versions, and designed ONE workflow solution (Claude's design, three
  angles, judged, merged, checked by skeptics; 33 helpers, about 6.6 million tokens). His day stays
  his words only ("where are we", "wrap up", "done", "yes"); new: his asks said back numbered and
  tagged before work, one project list changed only on proof (target, limits newest-wins, pieces in
  three states, what waits on him), his week on the status line, "See it:" endings, his liked
  behaviours as protected examples. Built in 8 slices, each on one word from him. Nothing built yet:
  13 questions wait (Next 0). Shown to him as a private page with his eight-month habits; the design
  files are kept untracked in .claude/workflow-redesign-2026-11-02/ for the build.
- **2 Nov, the five-week review.** His words: "review how it's been going overall. there have been a
  lot of thigns running. you know what i want and what i am trying to achieve with all this. do soem
  research, read some stuff see what techniques we can transplant into this to achieve the goal. try
  to produce understandable things in the way i understand them based on how you get it from our
  chats and also produce some diagnostics for me and my behaviour and the thigns i seem good at and
  bad at whileworking and understanding and conveying stuff". Done as a private page for him (17
  helpers, about 3.3 million tokens, about an hour; every quote and number checked by skeptics).
  Claude's reading of the result: his projects moved a long way; "progress captured" is the weakest
  part of his goal (he still asks where things stand about once in 14 messages in Whobe); most misses
  are Claude's (reading his words bigger, guessing now-or-later wrong, paperwork endings, spending
  before saying the cost). Six techniques proposed (Claude's, from aviation read-back, hospital alarm
  management and handovers, specification by example, Shape Up): none built; three questions wait
  for his yes (Next 0).
- **2 Nov, found broken during the review and fixed (committed, not pushed):** the scorecard's
  old-code share divided by every versioned line, so the bike game read about 1 in 4 replies on old
  plugin code where the truth is 54% (238 of 445); it now counts over the lines that carry the flag
  (plugin-toolkit 1.24.1). And a 28 Oct test comment named a full Windows system path; repo-guard had
  not seen it because the file was untracked when it ran.

- **11 Oct, mods:** studied and dropped. His words: "it sounds like we need to drop the mods for now
  and see what improvements we can do to the reviewer."
- **11–13 Oct, the reviewer.** His words: "I'm losing track and I don't know if what I said is being
  followed or what if Claude understood is being followed." He chose to keep the review outside the
  turn ("i like the ability to add things or the option not to wait for it"), then "sounds good
  let's do it" to Claude's six fixes. Built: Claude says when the review starts ("its findings follow
  in about 8 minutes"); the reviewer reads all his words since the last review, whole; its findings
  are carried to him in whatever request he is on, once per review; its list for him is You asked /
  Claude took it as / Done / Not done / Needs your yes / Not checked / Tests changed. On 27 Oct he
  kept all five of those choices as they are ("the rest is yes").
- **13–27 Oct, closing a window.** His words (13 Oct): "tbh i care more about how i'll close the
  session. that is where things needs to be kept, cleaned and prepared. the new kickoff is somethign
  that the previous session should give me to copy". His answers to Claude's 15 questions (27 Oct):
  "1 yes, ideally i'd say something shorter though. 4 if i go on ahead the result feed into the new
  session. 5 i am not sure about this, as long as everyhting useful is kept then ok. the rest is
  yes". Built (plain 0.4.0, the close skill):
  - it starts only on his words; a short "wrap up" is enough (28 Oct, asked whether "wrap up" is
    the phrase he wants: "right");
  - kept: his words and decisions into the project's records, the logic map's status, a commit;
    pushed only when he says so;
  - cleaned: anything useful saved first; only what that window started is stopped or deleted;
    older notes and memory left alone;
  - a review still running is not waited for: Claude found that a helper keeps running after
    /clear and reports into the new window, and the new window now carries its findings to him
    (turn-end);
  - the reply ends with "Type /clear, then paste this:" (with /reload-plugins first when the window
    runs older plugins) and a plain box holding only "Read <the note> first, whole, then do it."
  - `/next` is out completely, as he said yes to.
  Logic: docs/logic-map.md Part 4 (K0–K6).
- **25–26 Oct, his third standing rule, "Everything is your job".** In his personal instructions on
  this machine; "check my setup" carries it to other machines (its 16th item); the reviewer judges
  it.
- **28 Oct, found broken before the push and fixed:** "check my setup" said his verification-rules
  hook "did not run" whenever it was started from PowerShell or cmd: it asked Windows for any bash
  and got the one for Linux on Windows (WSL) instead of Git Bash. It now finds Git Bash beside Git.
- **Checks at the last change (28 Oct):** all 126 test suites pass, started from PowerShell; the
  registry check is consistent; repo-guard is clean. Not tried live yet: his first real "wrap up"
  is the live check.
- **28 Oct, pushed.** Asked "shall I push all of it now (5 commits)?", he said "right"; the 13–27 Oct
  work went out together, as he had said ("work on the rest and we push together").
- **28 Oct, a sample taken for the real thing.** The 27 Oct reply showed a sample of the closing's
  copy box with a real-looking note name; he pasted it after /clear and no such note existed, so
  that window was never wrapped up. Claude now writes any sample box with a `<placeholder>`.
- **Still true:** idle compaction is switched off in his personal settings (12 Oct). Setup changes take
  effect in a newly opened window or after `/reload-plugins`, not after `/clear`.

## Next (whose each is)

0. **His 13 yeses on the workflow solution** (his; one line, "1 yes 2 yes …" or "the rest is yes").
   They replace the five-week review's three. Claude's guess is yes to each: (1) build it in slices,
   only from the toolkit's windows; (2) each slice pushed on one word, windows to reload named;
   (3) keep full conversations a year; (4) record-keeper off in agent-game for the one list; (5)
   delete the five memory notes it makes redundant, after their content moves; (6) retire @verify
   and @fresh; (7) the reload line in game windows too; (8) reword twin-game's "a datapoint, not a
   finding"; (9) kb hints off in twin-game; (10) the paid replay before each reply-style change;
   (11) what he meant by "Why can't kb add to my prompts?"; (12) push twin-game's 437 local commits;
   (13) remove the Serena reads guard, and push today's two fixes. Check: each answered, then done.
   In the ant game, Claude puts back the tests it loosened without asking (his tests rule decides).
1. **Every open window, twin-game's included, gets `/reload-plugins`** (his; one command per window;
   pushed and installed on this machine 28 Oct). Check: that window's end-of-turn record shows the
   installed version, not an older one.
2. **See the closing and the reviewer live** (Claude, in his next real work after the reload).
   Check: his first "wrap up" ends with the copy box and nothing after it; a review left running
   shows its findings in the next window; the review's one line when it starts, and its seven-line
   list.
3. **twin-game push** (his, one command, given to him on 1 Oct). Check:
   `git rev-list --count origin/spinoff-toy..spinoff-toy` is 0.
4. **Rotate the three keys pasted on 28 Sep** (his; only he can). Check: the old keys are revoked at
   each provider.
5. **Run "check my setup" on each of his other machines** (his: "i wanna add it to my other machines at
   least"). Check: every line fine, or the ones left are the ones he chose to keep.
6. **twin-game's locked tests** (Claude, with one question to him). Check: the locked list quotes only
   words he typed, with dates.
7. **Whobe's payment code still says VAT-exempt** (Claude, in the Whobe project, before any real
   charge). His certificate settled 24% VAT on 29 Sep.

## Open decisions

- Claude's remaining proposed removal: the Serena "too many reads" guard. Needs his yes.
