# mk-cc-resources — the page

Rewritten whole at the end of a sitting, after the answer to him, in words he can read. His words
are quoted; anything Claude proposes is marked as Claude's. History lives in git and `DECISIONS.md`.

## What this is

His Claude Code plugins. His words (2026-09-17): "i just want a good way to chat into claude freely
and have my vision made and progress captured." And (2026-11-11): "I'm trying to build something
that helps me use Claude and somehow have Claude work better with me." Public repo; built first for
his own projects.

## His rules (his words; the newer one wins)

- How he wants to work (11-11): "The way that I like to work is, you know, think out loud, be challenged, given thoughtful ways to help me move my plans forward. And then I also want the work done properly. I don't want patches on patches everywhere. This has been a great issue for me. I want proper solutions, and I want things tested before given to me. I don't want things dropped."
- Where he comes in (11-11): "what I need, is to be more involved in the parts that need me. But I don't always need to be involved. Ideally, I wouldn't be involved in how the code works. But when the code does not work, it creates frustration because I have not been involved and I don't know how to help fix it."
- He is prototyping (11-11): "I want the code to be good and decoupled because I like changing things and I like being fluid. And this is a, you know, a prototyping thing. I don't have a final product in mind, so I need to reach that somehow, both conceptually, but also implementation wise."
- What "dropped" means (12-30): "I don't want things being dropped doesn't mean not pushing on time, i push when i want to. Things not being dropped is having a list of things to do and then calling finished with things left hanging or minimal effort being put in or things that may be hard being defered."
- What he wants from code (12-30): "better code archtecture that will promote code reusability and easier pivots" and "it's important to be able to produce high quality results but not be incapable of changing things after that."
- "i don't want more work nor less stuff. I want results" (11-11)
- "it is important that I see things, but they need to be presented well and concisely, because I don't have the capacity to read everything all the time. And if something is too long when I don't have time, I don't look into it. And that's where I lose traction." (11-03)
- "keeping everything still sounds wrong. I think if we have contradictions we keep the latest input on them." (09-17)
- "if you just add the line somewhere, you're not gonna respect it." (07-21) and "trying to gate this is a lost cause" (09-21). Claude's reading: mechanisms go on plumbing (installs, settings, file writes), never on understanding him.
- "we go for quality, not necessarily speed" (08-23, said when a 46-second wait was proposed to be cut).
- "The engine works through the inbox without me — that is totally false. This can never happen." (07-21) For test runs he sets up: "the sessions don't come back, you don't interfere, we just let them ahve a go" (09-20).
- "this cannot be poitning me to files. it needs to be giving me eveyrhting i need in a digestible manner within this environment" (09-08)
- "not just numbers but in general not speaking and doing things in my voice" (07-27)
- "ask me for things you are assuming dude this needs to be an always thing, you need to be asking for these so taht we can have clear communication, not take it and run." (10-14)
- His three standing rules live in his personal instructions, each in his words: tests before code (09-10, 10-01), logic before code (10-07), everything is your job (10-25).
- Tests (22 Dec): "the tests are there to help you understand if you hit the marks, not be obstacles or soemthing you can sidestep. if what they are testing is valid or changed then you don't need to ask"
- One deciding window with helpers (6 Dec): "this main session will be the brain using fable model and it will use workers of opus to do any work necessary. the brain makes deceisions with only the important context." He runs it in every project he works in now.
- Side by side (28 Dec): "it should be the work of the "brain" to handle this and maximize parallelization. And if we can bunch things up like reviews and tasks that are close by or affect the same thing again should be tasked correctly." Found faults still get fixed; he turned down making them wait.
- Nothing personal in shipped files (his global rule; `repo-guard` checks it).

## Where we are (2026-12-30)

- **30 Dec, a new rule for code, and the pep talk gone.** His words: "do it and then check it's done
  against a list that defines what needs to be done now". Pushed and installed on this machine the same
  day, on his "yes". Not yet seen in a real window.
  - "Reuse first, easy to change" replaces the Generalize-First rule in his personal instructions (there
    already) and in the setup check (plain 0.7.0). Four fresh sessions, two with none of his
    instructions, had each said to replace it.
  - The four "read this before doing anything" lines are out of every plugin here, his own how-tos,
    Auto-chessed, twin-game, Whobe and the personal site; nothing tells Claude to copy them any more.
    In the three games it is merged on this machine only. Old branches there still carry them; how to land
    one is in each game's next-window note, with the small remover kept in his Claude folder. About 20
    Auto-chessed branches and 7 in twin-game now clash in a few files.
  - The end-of-turn check no longer tells Claude off for asking his yes, and the changed-tests check reads
    46 copies of Auto-chessed in under 1 second, was 6 (turn-end 0.19.0).
  - Shorter instructions: personal site 29,000 to 12,000 characters, Auto-chessed 20,000 to 15,600;
    twin-game's now follow his 6 Dec words. The personal site's are not committed.
- **30 Dec, what his sessions are fed.** He asked: "review the things my sessions get fed noramlly and from
  this marketplace in order to work effectively with opus 5.6". Six fixes, all on his "Clean up everything":
  - The session summary (kb 0.18.0) is no longer repeated: 395 full copies in 10 sessions since 22 Dec,
    377 of them on helper reports. Pushed and installed on this machine
    the same day, on his "yes". Not yet seen in a real window.
  - Serena's reminder is gone. It had blocked helpers' reads and searches 992 times since 10 Dec.
  - This project's instructions lost their version history; his personal ones lost the opening pep talk,
    the plan-mode line and a tool that is not installed. None of his quoted words changed.
  - Eight unused claude.ai skills are off; plugin-toolkit and prism are on only here.
  - His settings files have copies from before, ending `.bak-2026-12-30-doctor`.

- **28 Dec, side by side in every project.** His words: "What ideally would happen is more parallelization
  so my requests don't stay back" and "the point is not to do it for this specific case but figure out how
  to do it generalized". The note a window leaves and the project's task list told every project to work
  one by one; now each job says what it touches and what it waits for, and all that waits for nothing
  starts together. Pushed on his "do it". Not yet seen in a real window.
- **22 Dec, the checks follow his helpers.** He asked for a review of what we have been doing "and
  specifically the parts that i am habitually using", then: "sounds good lets do it along with
  anything else you might think i could benefit from based on the way i work". What Claude measured:
  helpers do nearly all the work now, and the end-of-turn checks only saw the deciding window. Built,
  pushed on his "yes" and installed on this machine the same day:
  - The reviewer is given finished helper jobs while others still work, a few at a time. Replayed
    over five real windows: 160 jobs in 76 reviews, where 15 reviews really ran. More reviewer runs
    is the cost.
  - A changed test is told once, by the window whose work it is, naming the helper's job. In those
    windows 145 of 351 lines were repeats.
  - A question must make sense to him cold; what he could not know, Claude decides and says so.
  - His way of working with helpers, and his 22 Dec words on tests, are in his personal instructions
    on this machine already (the setup check puts them on others).
  - "We have a new model, take a look" now starts from his own messages and leaves out what he
    turned down; closing a window starts on the phrases he really uses.
  - Not proven yet: none of it has run live in one of his windows.
- **11 Nov, still open from then:** he asked to be taught the ways of feeding Claude ("teach me how it
  works"); Claude answered with a design, nothing agreed. The workflow solution of 2 Nov is turned
  down for good ("i didn't like that solution the first time you suggested it"); its files stay
  untracked and unused.
- **Earlier and still standing** (detail in git and `DECISIONS.md`): the reviewer and its short list for
  him; closing a window on his "wrap up"; his three standing rules; idle compaction off (12 Oct).
- **Still true:** setup changes take effect in a newly opened window or after `/reload-plugins`, not
  after `/clear`. A sample copy box is always written with a `<placeholder>`.

## Next (whose each is)

0. **See kb 0.18.0 live** (Claude). His part: `/reload-plugins` in each window open since before 30 Dec.
   Check: in his next window with helpers, the summary goes in once, and again only after a compaction.
0b. **See the 30 Dec work live** (Claude; his part: `/reload-plugins` in each window that was open). Check: a reply that asks his yes gets no
   second message; the changed-tests line in Auto-chessed names no unread copies.
1. **`/reload-plugins` in each window that was open on 22 Dec** (his; one command per window). Other
   machines: update the plugins, then "check my setup".
2. **See it live** (Claude, in his next window with helpers). Check: a finished job gets its review while
   others work, and no changed test is told twice. If the reviews cost more than they find, the two
   numbers (three jobs, half an hour) are in one place.
3. **His answer on who owns the code** (his): should Claude restructure his projects' code freely?
   Claude's guess: yes for how it is built, never for behaviour he has already seen working unless it
   tells him first.
4. **In the ant game, put back the tests loosened without asking** (Claude). Not re-checked since 11 Nov.
5. **Rotate the three keys pasted on 28 Sep** (his; only he can).
6. **"Check my setup" on his other machines** (his).
7. **Whobe's payment code still says VAT-exempt** (Claude, there, before any real charge; his
   certificate settled 24% on 29 Sep).

Items 4, 5 and 7 wait on his word (12-30): "not imporatnt to me at this point". Do not raise them unasked.

## Open decisions

- Who owns the code (Next 3).
