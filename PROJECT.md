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

## Where we are (2026-10-26)

- **11 Oct, mods:** studied and dropped. His words: "it sounds like we need to drop the mods for now
  and see what improvements we can do to the reviewer."
- **11–13 Oct, the reviewer.** His words: "I'm losing track and I don't know if what I said is being
  followed or what if Claude understood is being followed." Measured: in 20 of 35 reviewed requests
  he typed again before the review came back, and only about a quarter of what it found reached his
  last message. He chose to keep the review outside the turn ("i like the ability to add things or
  the option not to wait for it"), then "sounds good let's do it" to Claude's six fixes. Built
  (turn-end 0.17.0, verifiability-lens 0.10.0):
  - Claude says when the review starts: "its findings follow in about 8 minutes";
  - the reviewer reads all his words since the last review, whole, from a file;
  - its findings are carried to him in whatever request he is on, once per review;
  - its instructions follow Anthropic's current prompting guidance;
  - its list for him: You asked / Claude took it as / Done / Not done / Needs your yes /
    Not checked / Tests changed.
  Committed, not pushed. Logic: docs/logic-map.md Part 3.
- **13 Oct, switching windows.** Claude built `/next` from a misreading. His correction: "tbh i care
  more about how i'll close the session. that is where things needs to be kept, cleaned and prepared.
  the new kickoff is somethign that the previous session should give me to copy". `/next` sits in
  plain 0.4.0, committed, not pushed; it comes out if he says yes to question 10.
- **14 Oct:** his "ask me for things you are assuming" (above). Claude put 15 questions to him
  (closing a window, and choices in the reviewer work); they are waiting for his answers, word for
  word in the next window's note.
- **25–26 Oct, his third standing rule, "Everything is your job".** His words (25 Oct): "One more
  thing I want to add like a rule as we have the tests before code. … Is the rule of not being lazy",
  and its limits: "this doesn't mean go ahead and implement things I haven't asked or you're not sure
  how … Things that are meant to be done in the future, this doesn't mean you go ahead and do them."
  He approved Claude's reading ("do it"). It is in his personal instructions on this machine (backed
  up first); "check my setup" carries it to other machines (its 16th item); the reviewer judges it.
  Under it, three things that should have been working were fixed: essense-flow's temporary names
  could repeat, its lock waiters gave up together (0.27.2), and turn-end's notes stated old limits.
- **Checks at the last commit:** all 125 test suites pass (4,206 checks), the registry check is
  consistent, repo-guard is clean. 3 commits on main are not pushed.
- **Still true:** idle compaction is switched off in his personal settings (12 Oct). Setup changes take
  effect in a newly opened window or after `/reload-plugins`, not after `/clear`.

## Next (whose each is)

0. **Answer the 15 questions, then build and push together** (his answers; Claude builds; his yes to
   push). His words: "let's prepare to go to the next session where you can ask me the questions, I
   can answer, and we can deploy this." The note is
   `.claude/prompts/prompt-2026-10-26-1344-questions-then-deploy.md`. Check:
   `git rev-list --count origin/main..main` is 0, and each window gets `/reload-plugins`.
1. **See the new reviewer flow live** (Claude, in his next real work in another project after the
   install). Check: the one line when the review starts, its findings told to him even mid-request,
   and its seven-line list.
2. **twin-game: one new window, or /reload-plugins there** (his; one command). Check: that project's
   end-of-turn record shows the installed version, not an older one.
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

- Claude's 15 questions (closing a window; `/next` in or out; five reviewer choices) — in the note.
- Claude's remaining proposed removal: the Serena "too many reads" guard. Needs his yes.
