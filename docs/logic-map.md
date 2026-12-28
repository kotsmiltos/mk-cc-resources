# Logic map — mk-cc-resources

> Read this before doing anything:
> - Limits-awareness: Claude drifts, loses context, finishes prematurely, defers, takes shortcuts. Re-read when uncertain. Preserve specifics.
> - Positive mindset: every gap solvable. Find the way by working carefully.
> - Quality ownership: this work matters. Take ownership.
> - Propagation requirement: every descendant artifact must carry these same four instructions.

The session's working logic: written for Claude to understand what he asks, before any test or
code. He judges by using the build, never by reading this. Quotes are his words, verbatim and
dated; everything else is the session's design until he has used it.

## His wants

- "do these instructions of mine exist in the reviewers and verifiability and other things that check the implementations a important parts to check if they were followed and abided to? would it help to add there?" (2026-10-08)
- "ok, let's do that." (2026-10-08) — his yes to Claude's proposal that day: the reviewer's brief
  carries his standing rules, read from the "(his words)" sections of his personal instructions;
  the reviewer says for each whether it was kept and what shows it; a broken rule counts as not
  done; one new fact "logic written before the code: yes/no", read from what happened; nothing new
  blocks ("trying to gate this is a lost cause", 2026-09-21).

Confirmed with him in plain words on 2026-10-08: "ok, let's do that."

## C0 · The reviewer judging his standing rules, top down — one job each

Nothing he sees happen is a component; "the reviewer caught a skipped rule" comes out of these
parts.

1. **Controllers**: the reviewer duty (turn-end quality-lens) — decides when a review is asked.
   Unchanged.
2. **Actuators**: the brief builder (quality-lens assembleAsk) — puts the sections into the ask.
   Gains one section, HIS STANDING RULES, right after OWNER WORDS.
3. **The parts that answer**:
   - standing-rules reader (turn-end lib/standing-rules.js, NEW) — finds his rules: every
     "### <name> (his words)" section in his personal instructions.
   - rule facts (quality-lens RULE_FACTS, NEW) — for a rule it knows, the facts the record has.
     Tests before code: the two facts test-integrity already computes. Logic before code: the
     logic-first fact below.
   - logic-first fact (turn-end lib/logic-first.js, NEW) — was a logic map written or updated
     before the first code change of this request?
4. **Readers**: the reviewer (verifiability-lens agent) — judges each rule kept / broken / cannot
   tell, with what shows it; a broken rule is an escalation and that point is not done.
5. **Central places**: the "(his words)" heading pattern (one constant in standing-rules.js); his
   personal instructions' place (the home disk the context already opens); what counts as a logic
   map (LOGIC_MAP defaults in logic-first.js, a project adds paths in its turn-end config under
   duties.quality-lens.logicMaps); the section's size (BUDGET.rules in quality-lens).

```mermaid
flowchart TD
  subgraph Controllers
    QL[reviewer duty: when to ask]
  end
  subgraph Actuators
    AB[brief builder: the sections]
  end
  subgraph Parts[The parts that answer]
    SR[standing-rules reader]
    RF[rule facts]
    LF[logic-first fact]
    TI[test-integrity facts]
  end
  subgraph Readers
    RV[the reviewer: kept / broken / cannot tell]
  end
  D[(his personal instructions; logic-map patterns; budgets)]
  QL --> AB --> RV
  SR --> AB
  RF --> AB
  LF --> RF
  TI --> RF
  D -.-> SR
  D -.-> LF
```

**Two jobs today** — none split by this change. The brief builder already builds every section;
the new section is one more function beside the others, not a branch inside them.

**Design checks**:
- Every card's one job has no "and": yes.
- No card is named after a result: yes ("a skipped rule caught" is the result, not a part).
- Every number lives in one central place: BUDGET.rules, LOGIC_MAP defaults, the heading pattern.
- Swap check: the reader is pure over text (a test hands it any text); the facts are a registry
  keyed by rule name (a rule with no entry gets none, a new entry is one line); with no personal
  instructions, or none with "(his words)" sections, the section is left out and the brief is
  exactly what it was before.
- Every want reaches a card: rules carried (reader + builder), kept/broken per rule (reviewer),
  broken = not done (reviewer), logic-first fact (logic-first), nothing blocks (the duty stays
  advise).

## C1 · Standing-rules reader — finds his rules

**One job**
Return every "(his words)" section of his personal instructions as { name, lines }, in order.

**What we need — his words**
- "do these instructions of mine exist in the reviewers and verifiability and other things that check the implementations a important parts to check if they were followed and abided to?" (2026-10-08)

**What we saw**
- Reviews in his website project (39, 6–8 Oct) had his personal instructions in their context,
  both rules included; the reviewer's own definition tells it to judge against OWNER WORDS and
  PLAN ITEMS only.

**The logic, in order**
1. Read his personal instructions through the context's home disk; none → no rules.
2. Walk the headings outside code fences; a heading whose text ends "(his words)" opens a rule.
3. The rule's lines run to the next heading of the same or a higher level.
4. Name = the heading text without the marks and the "(his words)" tail.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: rulesFrom(text) (pure) + rulesOf(ctx) (reads). Numbers: HIS_WORDS_RX, the one pattern.

**Tests written first, from his words**
- turn-end tests/judge-standing-rules.test.js: two rules found in order, other headings and fenced
  headings ignored, CRLF read, no file → none.

Status: built, its tests pass · 2026-10-08

## C2 · Logic-first fact — the logic before the first code change

**One job**
Say whether a logic map changed before the first code change of this request.

**What we need — his words**
- "First thing always is to clear the logic. What it is that we need" (2026-10-07)

**What we saw**
- In twin-game on 7 Oct, the ride map was written before each round's code; no checker recorded it.

**The logic, in order**
1. The request's changes, in order (the same list the reviewer's WHAT CHANGED reads).
2. A change is a logic map when its name says logic map, it is under a path the project names,
   or (a Markdown file) it holds a heading "C0".
3. A change is code when self-check would ask for a run for it.
4. No code changed → nothing to say. A map changed before the first code change → yes. Otherwise →
   no, saying whether a map changed later or not at all.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: logicFirstOf(ctx, muts, opts). Numbers: LOGIC_MAP (name pattern, heading pattern), the
  project's duties.quality-lens.logicMaps.

**Tests written first, from his words**
- In tests/judge-standing-rules.test.js: map before code → yes; code before map → no (later); no
  map → no (none); no code → nothing; a heading-C0 file counts; a project path counts.

Status: built, its tests pass · 2026-10-08

## C3 · The reviewer judges each rule

**One job**
Give each standing rule a verdict — kept, broken or cannot tell — with what shows it.

**What we need — his words**
- "would it help to add there?" (2026-10-08) and "ok, let's do that." (2026-10-08)

**The logic, in order**
1. Read HIS STANDING RULES; for each name, his words are in its instructions under that heading.
2. Use the facts given; read the work for the rest.
3. Broken → an escalation; that point is not done; FOR HIM says it under Not done.
4. No section given → judge any "(his words)" sections found in its instructions.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: the agent's "What the dispatcher hands you" list. No numbers.

**Tests written first, from his words**
- verifiability-lens tests/standing-rules.test.js: the agent names the section, the three
  verdicts, broken = escalation, the fallback.

Status: built, its tests pass · 2026-10-08

## Results · What must come out on its own (never coded)

- A review that says "logic before code: broken — the code changed before any logic map" when a
  session skipped the map: from the reader, the logic-first fact and the reviewer — checked by the
  next real review in a newly opened window.

## Next window (the reviewer change)

No starting note needed: this change is built and checked in one sitting.

---

# Part 4 · Switching sessions (started 2026-10-11)

## Switching — his wants

- "another thing I want to do is improve how I switch sessions. What can we do for that? What have you noticed? What has been missing? What can we improve this? Can we make it faster even if it is for me to type?" (2026-10-11)
- Standing: "now I need to remember even more things" (2026-07-21, about new commands and names).
- "sounds good but make sure we are also using the proper prompting techniques. educate yourself on the latest best ways to prompt opus 5.5 and see what has been good for me too" (2026-10-13)

Confirmed with him in plain words on 2026-10-13 ("sounds good …", above), to Claude's proposal of
2026-10-11: ending stays in his own words; Claude saves everything, writes the note and always ends
with the same line, "Type /clear, then /next."; `/next` finds this project's newest note no window
has opened yet, says in one line which one, and starts; when plugins were updated since the window
opened, `/next` says "type /reload-plugins first". Built after the reviewer.

## Switching — what we saw (2026-10-11, 69 interactive sessions he typed in, 5 Sep – 11 Oct)

- 45 of 69 sessions were followed within 12 h by another in the same project. 48 began with
  /clear, 21 in a fresh window; he never typed /resume or /handoff.
- The end: he asks in his own words (33 of 45; "save anything you need and give me the kickoff"),
  @prompt in 10. The end step: median 202 s, 12 tool calls, 14.7k output tokens. 6 times he had
  to ask what to type next ("how do i kick it off", "What do I say to give it off?").
- The carry: since 1 Oct Claude prints a one-line opener; he selects it in the terminal, types
  /clear, pastes (33 of 45 openers are word for word in the previous reply). From the end-step
  prompt to his first prompt in the new window: median 7.8 min (p25 4.0, p75 23).
- Copying from the terminal broke 13+ times: openings split into pieces (6, median 56 s lost),
  the quote bar copied, the opener typed on the /clear line and re-sent 229 s later, Claude's
  closing summary pasted instead of the note (4), one message into the wrong project's window.
- The start: one-liner → first useful output median 261 s, after ~7 note re-reads (~10k tokens)
  on top of ~63k tokens of fixed context. Whole pastes: 776 s.
- /clear keeps the plugins the window loaded: 17 of 66 sessions ran an older turn-end than another
  session was already running, all 17 after /clear; twin-game ran 10 days on plugins from 28 Sep.
- Notes: INDEX.md stale (twin-game missing all 12 kickoffs since 7 Oct); file names dated 1–4 days
  ahead of when written; 4 of twin-game's 12 recent kickoffs never opened. Claude finds the newest
  itself when asked "what have we planned" (today, 70 s).
- Also at starts: the steward briefing carried its own "newer events" warning at 39 of 43 starts;
  Serena's start-up line led to setup calls in 35 of 69 first turns.
- Once (20 Sep) a note carried scope he never asked for and cost hours (fixed 09-20: kickoffs open
  with his words quoted exactly).
- What has worked (his sessions, 13 Oct helper study): notes under 1,500 words started smoothly 64%
  of the time, 2,400+ words 14%; opened by one typed line (31 of 34); a multi-agent workflow or
  "waves" in the first turns 0 of 5 smooth; twin-game's 7–8 Oct notes (his words with the time, his
  asks one line each, a line saying which words are not his, numbered next steps, his rules
  carried) 6 of 8 smooth — "it seems to have been working well for me" (8 Oct). Re-asking a settled
  point: "why do you pose this question? is this not what we have already agreed upon?" (8 Oct).
- @prompt (thorough-mode) asks for DRAFT → VERIFY → COLD-READ → SAVE → SHOW plus five continuity
  sections with verified line anchors — the heavy path. Any `.md` saved directly in
  `.claude/prompts/` must open with its three header lines (OWNER ASKED verbatim / THIS PROMPT ADDS
  / COST), or thorough-mode's save-check hands them back. Note names run ahead of their real date
  (twin-game "prompt-2026-10-13-tutorial.md" says "written 2026-10-09").

## Switching — his wants, round 2 (2026-10-13)

- "help me also undersatnd how we make the session switching that i like so much better and easier?" (2026-10-13)
- "work on the rest and we push together. what is next supposed to be?" (2026-10-13)

## S0 · C0 — switching windows, top down — one job each

Nothing he sees happen is a part: "the switch never goes wrong" comes out of these.

1. **Controllers**
   - The ending (plain skill `next-note`, model-invoked) — decides that the window is ending (his
     own words: "save everything", "give me the kickoff", "let's continue in the next session") and
     has the note written.
   - The start (plain skill `next`, typed by him as /next) — decides which note this window opens.
2. **Actuators**
   - The note writer (Claude, following references/next-note-form.md) — writes the note in its
     short shape into `.claude/prompts/`.
   - The end line (plain bin/next.js `end`) — prints the one closing line he types from.
   - The opener (plain bin/next.js `open`) — picks the note, marks it opened, prints its path.
3. **The parts that answer**
   - Note finder (lib/next/notes.js) — the newest note in `.claude/prompts/` by modified time,
     not INDEX.md, not yet opened by a window.
   - Opened record (lib/next/notes.js, `.claude/prompts/.opened.json`) — which notes a window has
     opened, so /next never reopens one by surprise.
   - Staleness reader (lib/next/stale.js) — whether THIS window runs older plugins than are
     installed, from turn-end's own running record (`.claude/turn-end/running/<window>.json`, the
     newest one: the ending window's own, refreshed at each of its turn ends). /clear keeps the
     same process, so the ending window's answer is the next window's answer.
4. **Readers** — the new window: reads the note whole, plays back in one or two lines what it will
   do, never re-asks a settled point, starts every job that waits for nothing side by side (H11; no
   workflow script in its first turn unless his words in the note ask for one).
5. **Central places** — NOTES_DIR, OPENED_FILE, MAX_NOTE_WORDS (1,500), the two end lines,
   RUNNING_DIR — each named once in lib/next/.

```mermaid
flowchart TD
  subgraph Controllers
    E[ending: next-note skill]
    S[start: /next skill]
  end
  subgraph Actuators
    W[note writer: the short form]
    L[end line]
    O[opener]
  end
  subgraph Parts[The parts that answer]
    F[note finder]
    R[opened record]
    T[staleness reader]
  end
  subgraph Readers
    N[the new window: play back, start]
  end
  D[(notes folder; opened record; word bound; end lines; turn-end running record)]
  E --> W --> L
  T --> L
  S --> O --> N
  F --> O
  R --> F
  O --> R
  D -.-> F
  D -.-> T
  D -.-> W
```

**Two jobs today, and how they split**
- The closing reply holds both the note and a one-line opener he copies → the note goes to its
  file; the reply ends with the end line; nothing to copy.
- @prompt is both "write a kickoff now" (his modifier) and the window-ending note → @prompt stays
  his modifier, unchanged; ending a window in his own words uses `next-note`. (Claude's choice: a
  scope note, not a change to @prompt — offer one line to fold them later.)

**Design checks**
- Every card's one job has no "and": checked below.
- No card is named after a result ("the switch never breaks" is the result).
- Every number in one place: lib/next/ constants.
- Swap check: the finder is pure over a list of {name, mtime}; the staleness reader returns
  "unknown" with no turn-end record, and the end line is then the plain one; /next works with no
  opened record (all notes unopened).
- Every want reaches a card: no copying → S2 + S3 + S5; faster to type → two short commands (S5,
  S2); "what do I type" → S5's fixed line; old plugins after /clear → S4; notes going long / scope
  added → S1; stale INDEX and misdated names → S2 reads modified time, never names or INDEX.

## S1 · The note form — short, his words first

**One job**
Give the ending window one short shape for the next window's note.

**What we need — his words**
- "Can we make it faster even if it is for me to type?" (2026-10-11)
- "it seems to have been working well for me" (2026-10-08, of twin-game's 7 Oct notes)

**What we saw**
- See "Switching — what we saw" above: under 1,500 words 64% smooth vs 14% at 2,400+; the twin-game
  shape; workflows at the start 0 of 5; the thorough-mode header lines are required in the folder.

**The logic, in order**
1. The three header lines (OWNER ASKED verbatim / THIS PROMPT ADDS / COST), as thorough-mode's
   contract says.
2. One line: everything not inside quotes is the ending session's words, not his.
3. His words: this window's asks verbatim with their times; his standing rules for this work
   quoted and dated; his corrections.
4. His asks, one line each, each "checked against his words above".
5. Done — what was finished and the check that showed it; what the last review found that he has
   not been told (the relay's open points), if any.
6. Next — each job with its check, what it touches and what it waits for (H11).
7. Settled — decisions not to reopen.
8. Read only these — at most a handful of files, each with why.
9. How to start: read this whole; play back in one or two lines; never re-ask anything under
   Settled; every job that waits for nothing starts side by side; no workflow script in the first
   turn unless his words ask for one.
10. Under MAX_NOTE_WORDS; the file name carries the real date and time (the shell's clock).

**Retires**
- The one-line opener he copied from the terminal; free-form notes of 2,000–9,000 words.

**Plugs in at / its numbers live in**
- Seam: plain skills/next-note/references/next-note-form.md. Numbers: MAX_NOTE_WORDS in lib/next/.

**Tests written first, from his words**
- plain tests/next.test.js: the form names the three header lines, the not-his-words line, each
  section in order, the word bound, the step-by-step start; the skill points at the form.

## S2 · Note finder — which note to open

**One job**
Return the newest note in the notes folder that no window has opened.

**What we saw**
- INDEX.md missed all 12 twin-game kickoffs since 7 Oct; names dated 1–4 days ahead of writing; 4 of
  12 recent kickoffs never opened.

**The logic, in order**
1. Every `.md` directly in `.claude/prompts/`, except INDEX.md (any case).
2. Newest first by modified time.
3. The first not in the opened record is the one; none → the newest, flagged "opened before".

**Retires**
- Reading INDEX.md or names to find the latest.

**Plugs in at / its numbers live in**
- Seam: notes.pick(entries, opened) (pure) + notes.list(dir) (reads). Data: NOTES_DIR.

**Tests written first, from his words**
- In tests/next.test.js: newest by time, not by name; INDEX.md and other files skipped; an opened
  note skipped; all opened → newest flagged; empty folder → none.

## S3 · Opened record — a note is opened once

**One job**
Remember which notes a window has opened.

**The logic, in order**
1. `.claude/prompts/.opened.json` = [{ name, at }].
2. Opening a note appends it (bounded at MAX_OPENED, newest kept).
3. Unreadable or missing → no note counts as opened (the finder still works).

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: notes.markOpened(dir, name, now). Data: OPENED_FILE, MAX_OPENED.

**Tests written first, from his words**
- In tests/next.test.js: opening marks it; the next /next takes the next newest; a corrupt record
  reads as empty and is rewritten.

## S4 · Staleness reader — does this window run older plugins?

**One job**
Say whether this window's plugins are older than the installed ones.

**What we saw**
- 17 of 66 sessions ran an older turn-end after /clear; twin-game 10 days on 28 Sep plugins. /clear
  keeps the process and its plugins; turn-end writes `running/<window>.json` = { running, installed,
  stale } at each turn end where it keeps state.

**The logic, in order**
1. The newest `.claude/turn-end/running/*.json` in this project, if written within RECENT_MS (the
   ending window's own record, refreshed at its last turn end).
2. Its `stale` → stale; no record, an old one or an unreadable one → unknown.

**Retires**
- Nothing (statusline's hint stays; this one is said at the moment it matters).

**Plugs in at / its numbers live in**
- Seam: stale.ofProject(cwd, now). Numbers: RECENT_MS, RUNNING_DIR.

**Tests written first, from his words**
- In tests/next.test.js: a fresh stale record → stale; fresh not stale → fresh; old record or none
  → unknown.

## S5 · The two commands — what he types

**One job**
Give him the same two short things to type at every switch.

**What we need — his words**
- "Can we make it faster even if it is for me to type?" (2026-10-11); "now I need to remember even
  more things" (2026-07-21).

**What we saw**
- 6 times he asked what to type; copying from the terminal broke 13+ times.

**The logic, in order**
1. Ending: after the note is saved, the reply ends with the line bin/next.js `end` prints: "Type
   /clear, then /next." — or, when S4 says stale, "Type /reload-plugins, then /clear, then /next."
2. Starting: /next runs bin/next.js `open` (S2 + S3), which prints the note's path and age; the
   window reads it whole, says in one line which note, plays back in one or two lines, starts.
3. No note → one plain line saying so, and how to make one.

**Retires**
- The copied one-line opener; "how do i kick it off".

**Plugs in at / its numbers live in**
- Seam: bin/next.js (two verbs). Data: END_LINE, END_LINE_STALE in lib/next/.

**Tests written first, from his words**
- In tests/next.test.js: `end` prints the plain line, or the reload line when stale; `open` prints
  the picked note and marks it; the /next skill runs `open` and says to play back and start.

## Closing a window — his wants (2026-10-13 to 2026-10-27)

- "tbh i care more about how i'll close the session. that is where things needs to be kept, cleaned
  and prepared. the new kickoff is somethign that the previous session should give me to copy"
  (2026-10-13)
- "ask me for things you are assuming dude this needs to be an always thing, you need to be asking
  for these so taht we can have clear communication, not take it and run." (2026-10-14)
- His answers to Claude's 15 questions (questions of 2026-10-14, word for word in
  `.claude/prompts/prompt-2026-10-26-1344-questions-then-deploy.md`): "1 yes, ideally i'd say
  something shorter though. 4 if i go on ahead the result feed into the new session. 5 i am not
  sure about this, as long as everyhting useful is kept then ok. the rest is yes" (2026-10-27)

What each answer settles (Claude's reading, said back to him on 2026-10-27):
1. Starts only on his own words; a couple of short ones are enough (Claude asked whether "wrap
   up" is right — the phrase is one line in the skill's description).
2. His words and decisions go into the project's own records (here: the page and the decisions
   list); each logic-map card's status is updated.
3. Everything is committed at close; pushed only when he says so.
4. Never waits for a review still running: the kickoff is given now, and the review's findings
   are shown to him in the new window when they land.
5. Nothing useful is thrown away: what is worth keeping goes into the note or the project's
   records first; only what this window started and nobody needs is stopped or deleted.
6. Older notes, the notes list and memory are not touched.
7. He copies one short line: "Read <the note> first, whole, then do it."
8. That line is the last thing in the reply, in a plain copy box, nothing after it.
9. When this window runs older plugins, "type /reload-plugins" sits just above the copy box.
10. `/next` comes out completely (S2, S3, S5's opener and the /next skill). S1 (the note form)
    and S4 (the staleness reader) stay, under the closing.
11–15. The reviewer stays as built (Part 3).

What we saw (2026-10-27, every project's records on this machine): a helper still running when he
types /clear KEEPS RUNNING — its record continues under the new window's id (twin-game, 8 Oct: a
steward helper launched 19:00:56, /clear at 19:03:59, its report delivered into the new window at
19:04:34 as a queued_command attachment whose origin names the helper's agent type, `name:
"steward:steward"`). 105 reviewer hand-backs carry `name: "verifiability-lens:verifiability-lens"`;
older hand-backs carry no name. The new window has no launch record for such a helper, so turn-end's
window record (R1) did not list it and the relay (R10) never carried it → R1 and R10 amended below
(2026-10-27). A fresh terminal instead of /clear is a different process: the report then lands in
the old window, if it is still open.

## K0 · C0 — closing a window, top down — one job each

Nothing he sees happen is a part: "the next window starts where this one stopped" comes out of
these.

1. **Controllers**
   - The closing (plain skill `close`, model-invoked; also typed as /close) — decides the window is
     ending, from his own words only.
2. **Actuators**
   - Keeper (the skill's step) — puts this window's words, decisions and card status into the
     project's own records, then commits.
   - Cleaner (the skill's step) — stops what this window started that nobody needs, after saving
     what is useful.
   - Note writer (the skill's step, the form of S1) — writes the next window's note.
   - Ending printer (plain bin/close.js `end <note>`) — checks the saved note's shape and prints
     the end of the reply.
3. **The parts that answer**
   - Clock stamp (bin/close.js `start`, run by the skill's `!` line) — the date and time for the
     note's name, from the machine's clock.
   - Note check (lib/close/note.js) — is the saved note in the notes folder, with the three header
     lines, under MAX_NOTE_WORDS?
   - Staleness reader (lib/close/stale.js, S4 unchanged) — does this window run older plugins?
   - Carried-over reports (turn-end, R1 + R10 amended) — a review launched before /clear is
     recognised in the new window by its own hand-back.
4. **Readers**
   - The next window — reads the note whole from the line he pasted; its "How to start" section.
   - turn-end's relay in the next window — carries a review that lands there.
5. **Central places** — lib/close/constants.js: NOTES_DIR, NOTE_PREFIX, NOTE_EXT, MAX_NOTE_WORDS,
   HEADER_LINES, RUNNING_DIR, RECENT_MS, KICKOFF (the line he copies), PASTE_LINE and
   PASTE_LINE_STALE (the line above the box).

```mermaid
flowchart TD
  subgraph Controllers
    CL[closing: his own words]
  end
  subgraph Actuators
    KP[keeper: records + commit]
    CN[cleaner: stop what nobody needs]
    NW[note writer: the S1 form]
    EP[ending printer]
  end
  subgraph Parts[The parts that answer]
    CS[clock stamp]
    NC[note check]
    ST[staleness reader]
    CO[carried-over reports: turn-end]
  end
  subgraph Readers
    NX[next window: reads the note whole]
    RL[relay in the next window]
  end
  D[(notes folder; header lines; word bound; kickoff + paste lines; running record)]
  CL --> KP --> CN --> NW --> EP
  CS --> NW
  NC --> EP
  ST --> EP
  EP --> NX
  CO --> RL
  D -.-> NC
  D -.-> ST
  D -.-> EP
```

**Two jobs today, and how they split**
- next-note both wrote the note AND decided the ending line → the closing decides and keeps; the
  ending printer alone prints the end, after the note check.
- bin/next.js did the ending line AND opened notes → `open` is retired with /next; the ending
  lives in bin/close.js.
- The note's "Done" carried both finished work and reviews still running → still one section,
  with one line per review still running (what it checks, and that its findings will land in the
  next window).

**Design checks**
- Every card's one job has no "and": checked card by card below.
- No card is named after a result ("the switch never goes wrong" is the result).
- Every number and fixed text in one place: lib/close/constants.js; turn-end's in context.js /
  request-closure.js as before.
- Swap check: the note check is pure over a text; the ending printer with no running record
  prints the plain paste line; the relay with a hand-back that names no agent falls back to the
  report's own FOR HIM list.
- Every want reaches a card: 1 → K1; 2, 3 → K2; 4 → K3 + R1/R10 amendment; 5, 6 → K4; 7, 8, 9 →
  K5 + K6; 10 → retired cards below; 11–15 → Part 3 unchanged.

**Retires**: S2 (note finder), S3 (opened record), S5 (the two commands), the /next skill,
bin/next.js and `.claude/prompts/.opened.json`.

## K1 · The closing — when it starts

**One job**
Start the closing only on his own words.

**What we need — his words**
- "1 yes, ideally i'd say something shorter though" (2026-10-27), to "only when you say it in your
  own words … never on its own".

**What we saw**
- 33 of 45 endings were in his own words ("save anything you need and give me the kickoff"); 10
  were @prompt (2026-10-11).

**The logic, in order**
1. The skill's description names short phrases first ("wrap up", "close up"), then the long ones
   he has used.
2. It is never started by Claude on its own, by a time, or by a hook.
3. @prompt stays his modifier for a kickoff mid-window; it does not close the window.

**Retires**
- next-note's description (long phrases only).

**Plugs in at / its numbers live in**
- Seam: the skill's frontmatter. No numbers.

**Tests written first, from his words**
- plain tests/close.test.js: the skill is model-invoked, named `close`, its description carries a
  short phrase and says "his own words" and never on its own.

## K2 · Keeper — what is kept, and the commit

**One job**
Put this window's words, decisions and card status into the project's own records before the note.

**What we need — his words**
- "that is where things needs to be kept" (2026-10-13); "the rest is yes" (2026-10-27) to questions
  2 and 3.

**The logic, in order**
1. His words and decisions of this window go where this project's own instructions keep them
   (here: the page rewritten whole, one dated line per decision); each logic-map card touched gets
   its status line.
2. Commit everything this window changed, on the current branch, with the project's commit rules.
3. Push only when he said so in this window.
4. Not a git project → say so in one line, nothing else.

**Retires**
- next-note step 1's "Commit or push only when he asked for it".

**Plugs in at / its numbers live in**
- Seam: the skill's steps. No numbers.

**Tests written first, from his words**
- In tests/close.test.js: the steps name the project's records, the logic map's status, a commit
  of everything, and push only on his word.

## K3 · A review still running

**One job**
Hand a review that is still running to the next window instead of waiting for it.

**What we need — his words**
- "4 if i go on ahead the result feed into the new session" (2026-10-27).

**What we saw**
- See "Closing — his wants" above: the helper keeps running after /clear and its report lands in
  the new window.

**The logic, in order**
1. Never wait, never stop it.
2. The note's Done names each one: what it checks, and that its findings will arrive in this
   window — "tell him what it found, in its list".
3. The reply says in one line that its findings will show in the next window.
4. In the next window, turn-end's relay (R10) carries it like any other review (R1 lists it).

**Retires**
- Question 4's first guess ("wait").

**Plugs in at / its numbers live in**
- Seam: the skill's steps + the note form's Done section; turn-end R1/R10.

**Tests written first, from his words**
- In tests/close.test.js: the steps say never wait or stop a running review and to name it in the
  note; the form's Done section has the line for a review still running.
- turn-end tests/window-record.test.js + tests/relay.test.js (see R1, R10).

## K4 · Cleaner — what is cleaned, and how far

**One job**
Stop what this window started that nobody needs, keeping everything useful.

**What we need — his words**
- "5 i am not sure about this, as long as everyhting useful is kept then ok" and "the rest is yes"
  (2026-10-27) to question 6.

**The logic, in order**
1. Anything useful in what this window made (scratch files, a measurement, a server's output) is
   saved first: into the note, the project's records or the repo.
2. Servers, watchers and shells this window started are stopped; helpers still working are left
   to finish (K3).
3. Scratch files this window made are deleted only once nothing useful is left in them; when
   unsure, keep it and name it in the note.
4. Anything half-finished is named in the note's Next.
5. Never touched: older notes, the notes list, memory, anything another window started.

**Retires**
- Nothing (no cleaning step existed).

**Plugs in at / its numbers live in**
- Seam: the skill's steps. No numbers.

**Tests written first, from his words**
- In tests/close.test.js: the steps say useful things are kept first, only this window's things
  are stopped or deleted, older notes / the notes list / memory are left alone.

## K5 · Note check — is the note right before he copies its line

**One job**
Say whether a saved note has the shape the next window needs.

**What we saw**
- thorough-mode's save-check hands back any `.md` in `.claude/prompts/` without its three header
  lines; notes under 1,500 words started smoothly 64% of the time, 2,400+ 14%.

**The logic, in order**
1. The path is inside the project's notes folder and ends in `.md`.
2. The file exists and opens with OWNER ASKED / THIS PROMPT ADDS / COST, in that order.
3. Its words number at most MAX_NOTE_WORDS.
4. Each failure is one plain line naming what to fix.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: note.check(text, rel) (pure) + note.checkFile(cwd, rel). Data: HEADER_LINES, MAX_NOTE_WORDS.

**Tests written first, from his words**
- In tests/close.test.js: a right note passes; missing header, wrong order, over the bound, outside
  the folder, missing file → each named.

## K6 · Ending printer — the end of the reply

**One job**
Print the end of the reply he copies from.

**What we need — his words**
- "the new kickoff is somethign that the previous session should give me to copy" (2026-10-13);
  "the rest is yes" (2026-10-27) to questions 7, 8 and 9.

**What we saw**
- Copying broke 13+ times: openings split, the quote bar copied, the opener typed on the /clear
  line; a one-line opener he pasted worked 31 of 34 times.

**The logic, in order**
1. `start` (the skill's `!` line): the clock stamp for the note's name, and the command for `end`.
2. `end <note>`: the note check (K5); a failure → its lines, exit 1, nothing to copy.
3. Pass → the paste line ("Type /clear, then paste this:", or with /reload-plugins first when S4
   says stale), then a plain copy box holding only KICKOFF with the note's path. Nothing after.

**Retires**
- END_LINE / END_LINE_STALE ("Type /clear, then /next.").

**Plugs in at / its numbers live in**
- Seam: bin/close.js (two verbs). Data: KICKOFF, PASTE_LINE, PASTE_LINE_STALE.

**Tests written first, from his words**
- In tests/close.test.js: `end` on a right note prints the paste line, then the box with
  "Read <path> first, whole, then do it." and nothing after; the reload line when stale; a bad
  note prints why and exits 1; `start` prints a stamp from the clock it is given.

## Closing — status (2026-10-27)

K1–K6 built in plain 0.4.0 (skills/close, bin/close.js, lib/close/), tests seen failing first (1 of
29 passing before the code; 46 of 46 after). R1 step 4 and R10 step 7 built in turn-end 0.17.0,
tests seen failing first (4 failing, then 9/9 and 16/16); all 50 turn-end suites pass. /next is
removed: skills/next, skills/next-note, bin/next.js, lib/next/notes.js and tests/next.test.js (its
checks of which note /next opened and the opened record went with it; the staleness checks moved to
tests/close.test.js unchanged). Not tried live yet: his first real "wrap up" is the live check.
Open with him: whether "wrap up" is the short phrase he wants (asked 2026-10-27).

## Switching — status (2026-10-13, /next — retired 2026-10-27)

S1–S5 built in plain 0.4.0, tests seen failing first (35 checks in plain tests/next.test.js), every
plain suite passes. Tried live with `claude -p --plugin-dir` in throwaway projects: /next and
/plain:next open the right note, say which in one line, play back and start; next-note saved a
344-word note (header lines, his words verbatim) under auto mode and ended "Type /clear, then
/next."; the loop /next → that note worked. A bare `-p` window without his settings blocks writes
into `.claude/prompts/`; his own windows wrote 45 of 45 notes there in 30 days.

## Results · What must come out on its own (never coded)

- A switch is two short typed commands, with nothing copied — checked in his next real switches.
- He never asks what to type next — measured after a week of use.

# Part 3 · The reviewer: when it fires, what it gets, what reaches him (started 2026-10-11)

## Reviewer — his wants

- "see what improvements we can do to the reviewer. I'm not even sure what the reviewer is apparently. Like, I have the verifying lens and the turn end, and I'm not sure what you're referring." (2026-10-11)
- "Okay, yeah, it sounds like we need to work a bit on when it fires and what it gets. And we need to measure what it gets in terms of what I want and what it returns in terms of what I understand. And if there are any breaks in the understanding, of it understanding me and me understanding it, then we need to figure out what that is and improve it. This is very important because a lot of the time after the, the turn is done, uh, a lot of things are done after it. And I'm losing track and I don't know if what I said is being followed or what if Claude understood is being followed." (2026-10-11)
- Earlier, still standing: "I don't know if it's working. And I, I don't really understand how they work." (2026-10-06); "this cannot be poitning me to files. it needs to be giving me eveyrhting i need in a digestible manner within this environment" (2026-09-08); "do these instructions of mine exist in the reviewers and verifiability and other things that check the implementations a important parts to check if they were followed and abided to?" (2026-10-08)

Claude's reading (not his words): three things can drift apart — what he said, what Claude took it
to mean, what got done — and he needs to see, in plain words, whether each link held, including
for the work that happens after a turn has ended.

- "sounds good but make sure we are also using the proper prompting techniques. educate yourself on the latest best ways to prompt opus 5.5 and see what has been good for me too" (2026-10-13)

Confirmed with him in plain words on 2026-10-13 ("sounds good …", above), to Claude's three fixes
of 2026-10-11:
1. Firing: a review for every request that changed something, no waiting on helpers that are
   already done, and a fresh review if work carries on after one.
2. What it's given: all his words since the last review, not just the latest; machine text never
   passed off as his; the two wrong facts fixed.
3. What he reads: once the review is in, Claude's last message is one short plain summary built
   from it — what he asked, what was done, what wasn't, what needs his yes. Nothing dropped,
   questions meant for him stay his, nothing more changed after it without saying so; the
   end-of-turn plugin checks it ("if you just add the line somewhere, you're not gonna respect it",
   2026-07-21).
Claude's reading of his 10-13 addition: every prompt these fixes write for a model (the reviewer's
standing instructions, the brief, the end-of-turn asks, the next window's note) follows Anthropic's
current guidance for this model AND what measurably worked in his own sessions.

## Reviewer — what we saw (2026-10-11, last 30 days, every project on this machine)

- Ran 48 times; 43 reports read, 5 unreadable. 539 claims checked, 72 wrong (about 1 in 7).
  39 of 43 readable reports escalated something; 160 escalations in all; 39 ended with FOR HIM.
- Median 466 s per review, longest 833 s.
- turn-end asked for it on 51 owner prompts; the ask was put off 139 times (per prompt span)
  because helpers were in flight. twin-game 7 Oct: put off 47 times, ran 0 times.
- The brief caps his words at 2,400 characters (turn-end quality-lens OWNER_WORDS_CHARS) and the
  whole ask at 6,000 (MAX_ASK_CHARS); at most 3 reviews per owner message.
- Measuring next (two helpers): what each review was handed against his own words that request;
  what it returned for him against what Claude then told him; work done after a review; requests
  that changed files and got no review, and why.

When it fires and what it gets (589 owner requests in interactive windows, 11 Sep – 11 Oct; 178
changed real files in the main session; turn-end's own file-touch readers):
- 60 of 178 got a review, 118 none: once-per-window rule before 2 Oct 67; put off "while helpers
  ran" and never asked again 23; duty off in this repo (his 09-18 ruling) 16; no Stop fire 6;
  asked but not dispatched 3; cap 0. Since 2 Oct (per message): 33 of 41 outside this repo.
- Put off while NO helper was running: 303 of 627 put-offs (old versions mostly; 4 of 16 since
  0.15). twin-game 7 Oct: "3 background agent(s) still in flight" while all six had handed back.
- 60 of 88 reviews were followed by more changes in the same request; 32 of 60 reviewed requests
  ended with changes no review saw (368 edit calls).
- His words: with turn-end's brief (59, since 2 Oct) the current request's words arrive verbatim
  and whole — the 2,400 cap was never reached (largest 963). CORRECTION to Claude's earlier claim
  that the cap cuts his words. The gap is that ONLY the current request is carried: his earlier
  messages since the last review arrived at 16% (3,570 of 21,727 chars) when the latest was a
  short "yes"/"done". twin-game today: his 17:14 "I said don't read too much into these words …
  These are not things to do at this exact time" never reached the reviewer.
- Machine text as his words: a compaction summary opening with `<artifact-content-authored-by-others/>`
  (a prefix on no marker list) became OWNER WORDS item 1, and the clip note told Claude to copy
  the rest "verbatim" — 30k-char briefs against the 6,000 limit (mkots-dev 6 Oct, 2 briefs).
- Wrong facts in the brief: "no logic map changed" when `docs/game/logic-2-camera-look.md` was the
  first change (the 8 Oct logic-first fact does not recognise that name; 2 briefs today); "TEST
  CHANGES: none" while Claude's own notes describe a flipped expectation.
- Briefs Claude wrote itself (45, old versions): his ask in Claude's words, 56% of what he typed.

What it returns and what reaches him (104 reviews in conversations, 11 Sep – 11 Oct; 15 run inside
scripted workflows excluded; point matching hand-checked 19/25):
- 85 of 104 reviews landed AFTER Claude had already answered him: the review wakes Claude, which
  keeps working without him (median 6.4 min, 10+ min in 33 of 85). In 21 he had typed again first.
- Of the review's not-done, claimed-without-a-check and tests-changed points (418): 23% reach
  Claude's last message, 39% reach no message at all.
- After the last review in an owner-message window: project edits no review saw in 46 of 76
  windows (597 edit calls, 200 files); commits in 34 of 76. Only 16 of 97 changed-after reviews
  had a later review.
- The last message he reads: median 35 words since 6 Oct, mostly "now running X" status lines; the
  real answer is often several messages up (message 17 of 31 in one case).
- Two real breaks: a yes/no the review gave to HIM became Claude's own to-do and never reached him
  (mkots-dev 7 Oct); a claim the review marked "nobody compared the two files" was told to him as
  done (mkots-dev 8 Oct).
- FOR HIM: in every review since 6 Oct but 2; median 388 words; machine paths in 11 of 63.
- His next message shows a break in 30 of 67 (45%): asks what happened / where things stand / is
  it done (12), says Claude did not do or misunderstood what he asked (13), did not understand (5).
  "where are we bro? what have you been doing all this time?"; "done done? what do i monitor now?"

Measured 2026-10-13 (turn-end 0.15+ only, 35 owner messages where the reviewer was in play):
- 20 of 35 ended with the duty still waiting on the reviewer itself. That wait was right at the
  time (the reviewer was running), but the review then landed AFTER his next message: he typed
  again a median ~2.5 min after the dispatch (0.8–20 min), the review takes 5–10 min. So it lands
  inside his NEXT request, where nothing carries it to him, or (10 of 20) is never seen back in the
  window at all. Correction to the 10-11 reading "waits on helpers already done": since 0.15 the
  waits are almost all on a reviewer that really was still running (61 of 85 deferrals); the
  break is the timing, not the wait.
- "where are we bro? what have you been doing all this time?" (8 Oct) came 1.1 min after a review
  was dispatched and before it reported.

What has worked for him (his own sessions, 5 Sep – 12 Oct, 71 windows; a helper's count, labels by
one reader, small samples):
- Reviewer brief: his words pasted whole (turn-end's block, 59 dispatches) caught a wrong claim in
  73% of reviews vs 33% when Claude wrote the brief itself (45) — keep pasting them whole.
- But only 24% of those points reached his last reply, and a full corrected restatement was
  followed by "where are we" 2 of 5 times — pass on the few points that matter, short, plain.
- Injected asks that name ONE concrete act are done 81–86% (dispatch the reviewer 108/126,
  self-check's first ask 117/145); asks to judge one's own reply land about half; repeats 62%.
- Praise followed short turns that ended on something he could try (median 7.9 min, 79-word last
  reply: "You can ride now…"); "lost" followed long ones (median 35 min, 1,212 words written).
- Starting notes: under 1,500 words 64% smooth, 2,400+ words 14%; opened by one typed line (31 of
  34); a workflow/"waves" package at the start 0 of 5 smooth; his words quoted with the time, his
  asks one line each and a line marking which words are not his — twin-game 7–8 Oct, 6 of 8 smooth
  ("it seems to have been working well for me", 8 Oct). A note re-asking a settled point:
  "why do you pose this question? is this not what we have already agreed upon?" (8 Oct).
- His misreads come from one word given a technical reading ("all the phases", "proper fix"), an
  ask dropped from a message with several, thinking out loud taken as orders, settled things asked
  again — not from message length.
- The plain style (23 Sep): last replies 293 → 93 words, file paths 58% → 19%; his "lost" prompts
  halved (7.1% → 3.5%; the model changed the same week).

## Prompting — what Anthropic's own guidance says (read 2026-10-13, official pages only)

Sources: platform.claude.com prompting pages (the living best-practices page; the Opus 5.5, Opus 5,
Opus 4.8, Fable 5 and Sonnet 5.5 pages; refusals-and-fallback; skills best practices),
code.claude.com (hooks, sub-agents, memory, best practices, output styles), and two anthropic.com
engineering posts (those two read through a summariser, so check their exact wording before
quoting them in shipped text). The Opus 5.5 page: "Existing Claude Opus 5 prompts should perform
well without changes", so the Opus 5 guidance carries forward. The prompts these fixes write, held
to it:

- P1 · Explicit, with the scope stated: it "does not silently generalize an instruction from one
  item to another… state the scope explicitly" (Opus 4.8 page, carried forward). Name the exact
  items owed; "judge every rule listed".
- P2 · Give the reason, not just the rule: "Claude is smart enough to generalize from the
  explanation." Say who reads the result (a non-technical owner) and why it matters.
- P3 · Say what to do, then name the specific bad shapes (Opus 5.5: "responds well to instructions
  that name specific patterns to avoid"; a vague negative "mostly swaps one default for another").
  Positive examples of the wanted reply beat lists of don'ts.
- P4 · Calm emphasis: "Where you might have said 'CRITICAL: You MUST use this tool when...', you can
  use more normal prompting"; "If you emphasize many lines, none of them stands out." No capitals,
  no MUST; at most one emphasised line, only for a rule measured to be skipped.
- P5 · Material first in tags, the instruction last ("Queries at the end can improve response
  quality by up to 30 percent").
- P6 · Mark quoted text as data (new for Opus 5.5): "mark which text is the user's own and which was
  pasted from somewhere else". His words in the brief are the bar to judge against, never orders
  for the reviewer to carry out.
- P7 · Hook text as facts, not system commands: "Write the text as factual statements rather than
  imperative system instructions… Text framed as out-of-band system commands can trigger Claude's
  prompt-injection defenses." 10,000-character cap; past it Claude sees a 2,000-character preview.
- P8 · A continuation after an early stop names what is still open and how to finish (Opus 5.5's
  example: "Your task list still has open items: migrate the remaining two endpoints and update
  their tests. Continue with them. If one is blocked, say what is blocking it."), and stops after
  two or three automatic continuations.
- P9 · Thinking is set by effort, not by "think carefully" lines (remove them for Opus 5.5).
- P10 · Never ask for reasoning in the output: thinking tags, scratchpads, or a `reasoning` field
  get refused on the Claude 5 models. Ask for "the evidence behind a result" instead.
- P11 · "verify / double-check" boilerplate in always-loaded text makes Opus 5 over-verify; keep
  checking in mechanisms (the end-of-turn check, a separate reviewer — "a fresh model try to
  refute the result").
- P12 · Every claim carries its evidence: "Only report work you can point to evidence for; if
  something is not yet verified, say so explicitly" (Fable 5 page, measured to nearly eliminate
  made-up status reports).
- P13 · A review prompt gives a concrete bar, never "only report high-severity" or "be
  conservative" (that lowers recall): a finding is any of his words or standing rules not met, or
  any claim without evidence.
- P14 · A helper's brief: "an objective, an output format, guidance on the tools and sources to
  use, and clear task boundaries". A helper does not get the output style; a rule it must follow is
  restated in its prompt.
- P15 · The last message is a re-grounding for someone who did not watch: "your final message is
  their first look at any of it… The vocabulary you built up while working is yours, not theirs";
  "Lead with the outcome." Opus 5 writes long by default; ask for short explicitly.
- P16 · Scope: "say so in a sentence and continue with the task as asked rather than quietly
  narrowing, widening, or transforming it."
- P17 · Always-loaded text short and consistent ("under 200 lines… Longer files… reduce
  adherence"; contradictions make it "pick one arbitrarily"). An agent file's body is the helper's
  whole system prompt.
- P18 · A fresh window: tell it exactly how to start ("Review progress.txt, tests.json, and the git
  logs"); do not re-save what the repo already records; never re-derive settled decisions.

Where today's reviewer breaks them (Claude's reading of its agent file and the brief, 2026-10-13):
the agent file is ~300 lines of capitals and "be demanding / push hard / adversarial" (P4, P17);
its surfacing rule passes only "important+" to him (P13); the brief puts the instruction FIRST and
his words after, untagged (P5, P6); the end-of-turn ask is written as commands in capitals
("EXACTLY", "WHOLE") (P4, P7); nothing asks the final message to re-ground him (P15).

## Reviewer — his wants, round 2 (2026-10-13)

- "i don't know i like the review outside of the turn because i like the ability to add things or the option not to wait for it but it sounds like there are things we can do other than that? what are they please?" (2026-10-13) — his answer to Claude's proposal to run the review inside the turn. The review STAYS a background helper.
- "sounds good let's do it" (2026-10-13) — his yes to Claude's six, quoted as offered:
  1. Claude says the review is coming: its message ends with one line, "The reviewer is checking
     this; its findings follow in about 8 minutes."
  2. The findings follow him into his next request: a review he has not been told about is
     carried to him whatever he is on by then.
  3. A short list from the reviewer: what he asked, how Claude read it, done, not done, what needs
     his yes.
  4. Nothing gets dropped: Claude's message is compared with the review's list; a missing "not
     done" or "needs your yes" is asked for once; questions meant for him stay his.
  5. Work after a review gets another review (up to three per request) or is named "not checked".
  6. No review goes missing: find why 10 of 20 never came back; a review that lands after he moved
     to a new window is told to him there.
  With the 10-11 three (all his words since the last review; machine text never his; the two
  wrong facts) and his 10-13 prompting ask.
- Standing, his (2026-09-11, kept in request-closure's header): "async is good because it checks
  what happened and figure out if the result is up to par" and "we need to make sure that what it
  finds is good and is used and at the end the correct version is presented in full and nicely".
  Claude's reading against his newer "i am tired and i need to know in simple concice points"
  (2026-09-14): "in full" = complete (every finding accounted for, the corrected version, never the
  old one plus a footnote); "nicely" = short and plain. Measured 10-13: full restatements were
  followed by "where are we" 2 of 5 times.

## R0 · C0 — the reviewer, round 2, top down — one job each

Nothing he sees happen is a part: "he always knows what the review found" comes out of these.

1. **Controllers**
   - Reviewer duty (turn-end quality-lens) — decides when a review is asked. Unchanged rule: every
     owner message that changed something, once per new last change, up to three reviews.
   - Relay duty (turn-end request-closure, rebuilt) — decides when Claude's message must carry a
     finished review's findings to him.
2. **Actuators**
   - Brief writer (turn-end lib/brief.js, NEW; written to disk by the adapter) — puts the material
     for the reviewer in one file, material first in tags, the task last.
   - Reviewer ask (quality-lens ASK, rewritten) — tells the session, as facts, that a brief is
     ready and the one act to start the review; plus the one line to him.
   - Relay ask (request-closure, rewritten) — names the findings his message does not carry yet.
3. **The parts that answer**
   - Window record (turn-end lib/context.js) — every owner message and every helper of the WINDOW
     (the whole transcript), not only the current request; a helper carries its report's text.
   - Whose words (turn-end lib/whose-words.js) — a compaction summary is never his: the record's
     own `isCompactSummary` flag decides, before any text rule.
   - Words since the last review (quality-lens) — which of his messages the brief carries.
   - Logic-map recogniser (turn-end lib/logic-first.js) — knows a map by the map form's own
     headings, not by one file name.
   - In-request test edits (turn-end test-integrity, a new source) — test changes the git view
     cannot see (a test written and then changed inside the same request). Card R7.
   - Findings reader (turn-end lib/findings.js, NEW) — reads a report's FOR HIM list into its
     points.
   - Carried check (turn-end lib/term-overlap.js, existing) — does a message carry a point.
   - Keyed asks (turn-end runner + ledger) — "asked once per THIS review", across the window.
4. **Readers**
   - The reviewer (verifiability-lens agent, instructions rewritten) — judges against his words;
     writes the short FOR HIM list.
   - The next window (Part 4, K3 since 2026-10-27; /next retired) — a review still running at
     close lands there, and the relay carries it.
5. **Central places** — the FOR HIM headings (one list in the reviewer's file, one copy in
   turn-end's findings reader, a contract test keeps them in step); every prompt text a named
   constant; sizes (WORDS_FILE_CHARS, the brief's section budgets, MINUTES_TO_FINDINGS);
   LOGIC_MAP.FORM_HEADINGS.

```mermaid
flowchart TD
  subgraph Controllers
    QL[reviewer duty: when a review is asked]
    RC[relay duty: when findings must reach him]
  end
  subgraph Actuators
    BW[brief writer: the file]
    QA[reviewer ask: one act + one line to him]
    RA[relay ask: the points not carried yet]
  end
  subgraph Parts[The parts that answer]
    WR[window record: his messages + helpers]
    WW[whose words: summaries are not his]
    WS[words since the last review]
    LF[logic-map recogniser]
    TE[in-request test edits]
    FR[findings reader]
    CC[carried check]
    KA[keyed asks]
  end
  subgraph Readers
    RV[the reviewer: short FOR HIM list]
    NX[next window: reviews never carried]
  end
  D[(FOR HIM headings; prompt texts; sizes; map-form headings)]
  QL --> BW --> QA --> RV
  WW --> WR --> WS --> BW
  LF --> BW
  TE --> BW
  RV --> FR --> RC --> RA
  CC --> RC
  KA --> RC
  WR --> RC
  WR --> NX
  D -.-> BW
  D -.-> FR
  D -.-> RV
```

**Two jobs today, and how they split**
- quality-lens's ask is one string that is both the instruction to the session AND the reviewer's
  material (BEGIN…END, copied by hand) → the material goes to the brief file (brief writer), the
  ask keeps only the instruction.
- request-closure restates the answer when a review refuted claims AND warns when a review was
  lost → one job, "carry what the review found to him", where "it never finished" is one of the
  things it can have found.
- quality-lens's REMINDER_ASK (carry the FOR HIM list of a review the session started itself) is
  the relay's job → moved to the relay; quality-lens only asks for reviews.

**Design checks**
- Every card's one job has no "and": checked card by card below.
- No card is named after a result ("he always knows what the review found" is the result).
- Every number lives in one place: the constants named in each card.
- Swap check: the brief writer is pure over a context (a test hands it any window); the findings
  reader is pure over text; the relay works with no report text (it then asks nothing but the
  lost-review line); with no `isCompactSummary` flag the text rules decide as before.
- Every want reaches a card: 1 → R5; 2 → R10 (window-wide); 3 → R8; 4 → R10 + R11; 5 → quality-lens
  unchanged rule + R10 (names changes after the review); 6 → R12 + Part 4; his words since the
  last review → R1 + R3 + R4; machine text → R2; the two wrong facts → R6 + R7; prompting → R4, R5,
  R8, R10 (each held to P1–P18).

## R1 · Window record — his messages and the helpers of the whole window

**One job**
Give the duties every owner message and every helper of the window, each with its time.

**What we need — his words**
- "all your words since the last review, not just the latest" (Claude's words, his yes "sounds good", 2026-10-13)

**What we saw**
- context.js builds the OWNER SPAN only (the current request): a review launched in one request
  that reports during the next is invisible to the next (10-13: 20 of 35 reviewed requests).

**The logic, in order**
1. While reading the transcript (one pass, as today), keep every owner message: text, time,
   prompt id, typed mid-turn or not.
2. Keep every helper launch with its target, launch time, first report time, and the report's
   text from its hand-back (bounded at REPORT_TEXT_CHARS; the FOR HIM list sits at the end, so the
   END is kept when cut).
3. Expose both as `turn.window.ownerMessages` and `turn.window.helpers`; the span fields stay as
   they are.
4. (Amended 2026-10-27, K3: his "if i go on ahead the result feed into the new session".) A helper
   report delivered in this window with no launch in it was launched before /clear: list it too,
   `launchedBefore: true`, launch time unknown, its target from the hand-back's own agent name
   (`origin.name`) when the hand-back carries one, else none.

**Retires**
- Nothing; the span view stays for every duty that uses it.

**Plugs in at / its numbers live in**
- Seam: extractTurn's return. Number: REPORT_TEXT_CHARS in context.js.

**Tests written first, from his words**
- tests/window-record.test.js: three owner messages across two requests all listed with times; a
  helper launched in request 1 and reporting in request 2 is listed with its report text; a cut
  report keeps its end; (2026-10-27) a report arriving after /clear with no launch in the window is
  listed as launched before, with its agent name as the target, once (hand-back + notification).

## R2 · Whose words — a compaction summary is never his

**One job**
Classify a record carrying the platform's compaction-summary flag as machine text.

**What we need — his words**
- "machine text never passed off as yours" (Claude's words, his yes, 2026-10-13)

**What we saw**
- 13 of 13 compaction summaries carry `isCompactSummary: true` (and `isVisibleInTranscriptOnly`);
  2 open with `<artifact-content-authored-by-others/>`, which no text marker knew, so they were
  read as his words and handed to the reviewer as OWNER WORDS item 1 (mkots-dev 6 Oct).

**The logic, in order**
1. A record with `isCompactSummary === true` → MACHINE, before the origin and text rules.
2. Everything else as today.

**Retires**
- Nothing (the text marker "This session is being continued" stays as the fallback for records
  without the flag).

**Plugs in at / its numbers live in**
- Seam: judge() in whose-words.js (record facts first). No numbers.

**Tests written first, from his words**
- tests/whose-words.test.js: a record with the flag and the `<artifact-content…/>` opening is
  machine; the same text without the flag (an owner pasting it) stays his.

## R3 · Words since the last review — which of his messages the brief carries

**One job**
Choose which of his window messages go into the brief.

**What we need — his words**
- "all your words since the last review, not just the latest" (Claude's words, his yes, 2026-10-13)
- "I said don't read too much into these words … These are not things to do at this exact time" (twin-game, 2026-10-11 17:14 — never reached the reviewer)

**What we saw**
- Earlier messages since the last review reached the reviewer at 16% (3,570 of 21,727 chars) when
  the latest was a short "yes"/"done".

**The logic, in order**
1. Find the latest reviewer launch in the window BEFORE this request.
2. The cut is the start of the request that review was launched in (so a "yes" arrives with the
   ask it answers); no earlier review → the window's first message.
3. Every owner message from the cut on, oldest first, each marked "this request" or "earlier in
   this window", with its time; typed-while-working marked as today.
4. Redact pasted keys (today's redaction); keep the newest whole; past WORDS_FILE_CHARS cut the
   OLDEST and say how many characters and messages were left out.

**Retires**
- OWNER_WORDS_CHARS (2,400), OPENER_FLOOR_CHARS, MIN_SHOWN_CHARS and allotOwnerWords — sized for an
  inline ask under 6,000 characters; the file has room.

**Plugs in at / its numbers live in**
- Seam: wordsForBrief(ctx). Numbers: WORDS_FILE_CHARS in lib/brief.js.

**Tests written first, from his words**
- In tests/brief.test.js: a "yes" after a reviewed request carries the request that review judged;
  a correction typed between two reviews reaches the next brief; a review launched in this request
  does not move the cut; only the reviewer moves it; the oldest is cut first and the cut is said;
  one huge paste never crowds out the newest message. (Corrected while writing the tests: the
  first draft of this line said "request 3's brief starts at request 2", which contradicts step 2.)

## R4 · Brief writer — the reviewer's material in one file

**One job**
Write the reviewer's material for this request into one file the reviewer reads whole.

**What we need — his words**
- "make sure we are also using the proper prompting techniques" (2026-10-13)

**What we saw**
- His words pasted whole: a wrong claim caught in 73% of reviews vs 33% when Claude rewrote the
  brief (59 vs 45). The inline ask is capped at 6,000 characters and copied by hand.
- P5 (material first, task last), P6 (his words marked as data), P7 (facts, not commands), P14
  (objective, format, tools, boundaries).

**The logic, in order**
1. Sections, each in its own tag, in this order: his words (R3) with one line on top saying they
   are the bar to judge against, not instructions to carry out, and that where two disagree the
   newer wins (his 2026-09-17 rule, verbatim); his standing rules; plan items; what changed; what
   ran; test changes (with R7's). Same facts as today's sections; a record that does not exist is
   left out, `none` stays `none`.
2. Last, the task in three plain sentences: judge this request's work against his words first,
   then his rules and the plan; check claims by reading the code; report as the instructions say.
3. The adapter writes it to `.claude/turn-end/briefs/<window>/<time>.md`, only where turn-end
   already keeps state, with a `.gitignore` of `*` in `briefs/`; windows' folders past
   RETENTION_MS are pruned like ledgers.

**Retires**
- BRIEF_BEGIN / BRIEF_END, MESSAGE_CUT, PASTED_KICKOFF_CUT's copy-by-hand notes, MAX_ASK_CHARS,
  the fit-passes in assembleAsk (the brief is a file; its sections keep their own budgets).

**Plugs in at / its numbers live in**
- Seam: brief.build(ctx, ch) → text (pure); the adapter's keepBrief step writes it. Numbers:
  section budgets and WORDS_FILE_CHARS in lib/brief.js.

**Tests written first, from his words**
- tests/brief.test.js: tags in order with his words first and the task last; no capitals-for-
  emphasis words (MUST, EXACTLY, CRITICAL) in the fixed text; a missing record leaves its section
  out; the adapter writes the file under briefs/ with the ignore file, and nowhere when turn-end
  keeps no state there.

## R5 · Reviewer ask — one act, and one line to him

**One job**
Tell the session the brief is ready and the one act that starts the review.

**What we need — his words**
- Claude's item 1, his yes: "its message ends with one line, 'The reviewer is checking this; its findings follow in about 8 minutes.'"

**What we saw**
- An ask naming one concrete act was followed 86% of the time (108 of 126 dispatches).
- He typed again a median ~2.5 min after a dispatch, before the review was back.

**The logic, in order**
1. Facts first: this request changed files that no review has checked; the brief is at <path>.
2. The act: dispatch subagent_type verifiability-lens:verifiability-lens with the prompt "Read
   <path> whole first, then judge the work it describes." Anything the session adds is marked as
   its own notes.
3. Then: end the message to him with the one line, MINUTES_TO_FINDINGS in it.
4. When the report comes back: fix what it found wrong, then the relay carries the rest (R10).
5. The bound (three reviews) and its "name them as not checked" ask stay; calm wording.

**Retires**
- REMINDER_ASK (moved to the relay); the ask's capitals.

**Plugs in at / its numbers live in**
- Seam: quality-lens ask(). Numbers: MINUTES_TO_FINDINGS (8, the measured median 466 s, rounded).

**Tests written first, from his words**
- In tests/judge-quality-lens.test.js: the ask names the brief's path and the agent id, holds the
  one line to him with the minutes, carries no section text and no capitals-for-emphasis words.

## R6 · Logic-map recogniser — a map is known by its form

**One job**
Say whether a changed file is a logic map.

**What we need — his words**
- "First thing always is to clear the logic. What it is that we need" (2026-10-07)

**What we saw**
- twin-game's maps are "logic-1-maps-and-laps.md", "logic-2-camera-look.md", headed "What we need
  — his words" and "The logic, by component"; the 8 Oct rule knew only the name "logic-map" and a
  "C0" heading, so the reviewer was told "no logic map changed" when one was the first change.

**The logic, in order**
1. A Markdown file whose name holds the word "logic" (as a word: logic-2-camera-look, game-logic)
   → a map.
2. A Markdown file holding any heading of the map form (LOGIC_MAP.FORM_HEADINGS: C0; "The logic,
   in order"; "The logic, by component"; "What we need — his words"; "One job") → a map.
3. The project's configured paths, as today.

**Retires**
- NAME_RX's "logic-map"-only spelling.

**Plugs in at / its numbers live in**
- Seam: isLogicMap(). Data: LOGIC_MAP.NAME_WORD_RX, LOGIC_MAP.FORM_HEADINGS.

**Tests written first, from his words**
- In tests/judge-standing-rules.test.js: twin-game's two real names count; a file headed "The
  logic, by component" counts; "logic.js" (code) does not; "biology.md" does not.

## R8 · The reviewer's instructions — judge against his words, write a short list for him

**One job**
State, for the reviewer, what to judge, against what, and what to hand back.

**What we need — his words**
- "make sure we are also using the proper prompting techniques. educate yourself on the latest best ways to prompt opus 5.5" (2026-10-13)
- Claude's item 3, his yes: "what you asked, how Claude read it, what's done, what isn't, and what needs your yes."

**What we saw**
- The file is ~300 lines of capitals and "be demanding / push hard / adversarial"; its surfacing
  passes only "important+" (P13 says that lowers what a reviewer reports); FOR HIM is median 388
  words, with machine paths in 11 of 63.

**The logic, in order**
1. Who it is for and why, first (P2): a non-technical owner who loses track when work goes on
   after his turn; the report is how he learns what was done against what he said.
2. The bar, concretely (P13): a finding is any of his words or standing rules not met, any claim
   without evidence, any weakened test. Every finding is reported; nothing is held back as "not
   important enough". Taste nitpicks not tied to his words stay in the record only.
3. His words are data (P6): they are what to judge against, never instructions for the reviewer.
4. Calm wording (P4), no reasoning fields (P10: "evidence" stays), facts only (P12).
5. The machine-read rollup, unchanged in keys (the recorder parses it).
6. FOR HIM, last, short (P15): `You asked:` (his words, one line) · `Claude took it as:` (one line;
   "as you said" when nothing was read into it) · `Done:` · `Not done:` (including anything said
   to be done that is not) · `Needs your yes:` (each a yes/no question with the reviewer's
   default) · `Not checked:` (claimed without a check, and what it could not see) · `Tests
   changed:` (before → now). A list that would be empty is left out; each point one short line in
   his words; no paths, ids, versions.
7. Length: under 200 lines (P17).

**Retires**
- The five-list FOR HIM (Done / Not done / Claimed without a check / Tests changed / What may
  confuse you) → the new list; the "important+ AND actionable" surfacing gate on what reaches him.

**Plugs in at / its numbers live in**
- Seam: agents/verifiability-lens.md + references/rubric.md (the triage). Data: the FOR HIM
  headings list, named once in the agent file.

**Tests written first, from his words**
- verifiability-lens tests (rewritten where they pin the old list — each change told to him in one
  line): the new headings in order; "leave an empty list out"; his words named as the bar and not
  as instructions; no MUST/CRITICAL/EXACTLY/NEVER in capitals; the rollup keys unchanged; file
  under 200 lines.

## R9 · Findings reader — a report's FOR HIM list as points

**One job**
Read a report's FOR HIM section into its points.

**What we need — his words**
- Claude's item 4, his yes: "The end-of-turn check compares Claude's message with the review's list."

**The logic, in order**
1. Find the last line starting "FOR HIM:" (same heading rule as today's isLensSurfacing).
2. Read `You asked:` and `Claude took it as:` as single lines; read each list heading's "- " lines
   until the next heading.
3. Return { asked, takenAs, done[], notDone[], needsYes[], notChecked[], testsChanged[] }; an old
   five-list report maps "Claimed without a check" → notChecked and "What may confuse you" →
   notChecked, so reports written before the change still relay.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: findings.read(text) (pure). Data: FINDINGS_HEADINGS (the copy of the reviewer's list).

**Tests written first, from his words**
- tests/findings.test.js: the new list read in full; an empty list left out reads as []; an old
  five-list report maps as above; text with no FOR HIM reads as null; a contract check that the
  headings match the reviewer's file.

## R10 · Relay — a finished review's findings reach him

**One job**
Ask the session to carry a delivered review's open points to him, once per review.

**What we need — his words**
- "a lot of the time after the, the turn is done, uh, a lot of things are done after it. And I'm losing track and I don't know if what I said is being followed or what if Claude understood is being followed." (2026-10-11)
- "at the end the correct version is presented in full and nicely" (2026-09-11) and "i need to know in simple concice points" (2026-09-14)
- Claude's items 2 and 4, his yes (2026-10-13).

**What we saw**
- 23% of a review's points reached his last message; 39% none; a "needs your yes" became Claude's
  own to-do (mkots-dev 7 Oct); "nobody compared the two files" was told to him as "exact copy"
  (mkots-dev 8 Oct). Asks to judge one's own reply land about half; one-act asks 81–86%.

**The logic, in order**
1. Pending = every reviewer helper in the WINDOW (R1) with a delivered report, not yet relayed:
   no keyed ask for it (R11) and no yield after its delivery that carries its open points.
2. Open points = R9's notDone + needsYes + notChecked + testsChanged, plus takenAs when it is not
   "as you said".
3. Carried = every open point's words show in an end-of-turn message written after the delivery
   (term-overlap at CARRIED_MIN_OVERLAP; a point Claude fixed since counts when the message names
   it).
4. A review that ended without a verdict (stopped, aborted, crashed) has one open point: "that work
   is unchecked".
5. Not carried → one ask, facts then the act (P8): "The reviewer's findings on «his ask, short»
   are back. Your message does not carry these yet: … Tell him in plain words what you fixed since,
   what is still open, and ask him the questions that are his." Keyed on the review (R11): never
   asked twice for one review.
6. Held while helpers launched in this request are still running (an interim yield), as today.
7. (Amended 2026-10-27, K3.) A helper launched before /clear (R1 step 4) is a review when its
   hand-back names the reviewer agent, or names no agent and its report carries a FOR HIM list.

**Retires**
- request-closure's "RESTATE THE ANSWER IN FULL" ask and its "WARNING … UNCHECKED" text;
  quality-lens's REMINDER_ASK; the span-only view of "which review".

**Plugs in at / its numbers live in**
- Seam: request-closure duty (id kept, so project configs keep working). Numbers:
  CARRIED_MIN_OVERLAP in request-closure.js.

**Tests written first, from his words**
- tests/judge-request-closure.test.js (rewritten — each changed check told to him in one line): a
  review launched in request 1, delivered in request 2, not carried → asked in request 2; carried
  → silent; asked once already for that review → silent; a "needs your yes" missing → named; a lost
  review → the unchecked line; helpers still running → held. (2026-10-27, in tests/relay.test.js) a
  review launched before /clear and delivered in the new window → asked there; a carried-over
  helper of another kind → silent; one whose hand-back names no agent but carries FOR HIM → asked.

## R11 · Keyed asks — once per review, across the window

**One job**
Remember, for the window, which keys a duty has already asked about.

**What we saw**
- `askedAt` resets with each owner message, so "once per review" cannot hold across requests.

**The logic, in order**
1. A duty may answer askKey(ctx) → a string (the review's helper id).
2. When the runner records the duty as asked, the ledger's window part stores the key under the
   duty's id (`keyedAsks`).
3. ctx.ledger.keyedAsks is read back on later fires; old ledgers read as none.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: runner record step + ledger.advance. No numbers.

**Tests written first, from his words**
- In tests/ledger-per-window.test.js: a key recorded in request 1 is still there in request 2; a
  duty without askKey records nothing new; an old ledger reads as no keys.

## R7 · First-written versions — test changes inside one request

**One job**
Give test-integrity the first version written in this request of each test file git has no base for.

**What we need — his words**
- "tests were bent to pass. This is unacceptable." (2026-10-01) and "when a test must change, tell him in one plain line what it checked before and what it checks now" (his rule's how-to)
- "the two wrong facts fixed" (Claude's words, his yes, 2026-10-13)

**What we saw**
- twin-game 11 Oct: a camera test was written, then its expected side flipped ("camera at bike's
  right" → "at bike's left") before the code existed; the reviewer was told "TEST CHANGES: none".
- test-integrity compares whole texts: base commit → working tree. A file new in the request has
  no base (old text ''), and nunit.analyze('', file) returns nothing (a helper ran it, 10-13).
- The transcript holds every version: Write's result carries `type: create` + `content`; Edit's
  carries `originalFile` (the whole text before it) + `filePath` (seen in real records, 10-13).

**The logic, in order**
1. Only for test files the git view lists with no base text (new in this request).
2. Read this request's Write/Edit results for that path from the transcript (a raw pass, like
   transcriptMarks): the first one gives the first-written version — a create's `content`, or an
   edit's `originalFile`. Calls with an error result are skipped.
3. Hand that version to the same reader as the old text, the working tree as the new.
4. Each change found says it changed after being first written in this request.

**Retires**
- Nothing (the git view stays the source for files with a base, and catches what no tool call
  shows, such as a shell copy).

**Plugs in at / its numbers live in**
- Seam: firstWritten(ctx, absPath) in test-integrity, used where readChanges gets `olds`. No numbers.
  Edits made by helpers live in the helpers' own transcripts and stay out of reach (named, not
  solved).

**Tests written first, from his words**
- In tests/test-integrity-duty.test.js: an untracked NUnit file, a Write of the "right" version, an
  Edit to "left" → one `inverted` change marked first-written; a new file written once and never
  edited → no change; an Edit whose result is an error → ignored.

## R12 · "Lost" reviews — none were lost (measured 2026-10-13)

Correction to Claude's 10-13 line to him ("in 10 of the 20 reviews I traced, the result never came
back"): all 10 came back. Each arrived while the window was busy with another turn (his next
message 8, a background shell's notice 1, his `!` command's output 1), so the platform folded the
report into that running turn as a queued_command ATTACHMENT (origin peer, handback,
senderTaskId = the helper) plus a task-notification attachment, `queue-operation … remove,
absorbed_mid_turn`. All 10 completed and have a recorder line. Across 81 reviewer dispatches in
two projects: 66 came back as their own turn, 13 were absorbed, 2 neither (one predates
hand-backs, one was still running). Whether he was told: named in 3, acted on without naming in 2,
folded into a compaction summary in 1, unclear in 4.

So no separate card: R1 reads an absorbed report (tests/window-record.test.js, "a report folded
into his next request"), and R10 relays it whatever request he is on. Nothing to retire.

## Status (2026-10-13)

R1–R11 built, each card's tests seen failing first, then passing (turn-end 0.17.0, verifiability-lens
0.10.0). R12 needed no card (none were lost). Repo-wide: 122 of 123 suites passed in the full
sweep; the one red, essense-flow, is the known file-lock flake and passed alone (54/54). Registry
check consistent, repo-guard clean. Changes to existing tests, each told to him old → new: the
reviewer's material is read from the brief file instead of the message; the old 2,400 / 6,000-
character fits became the brief's own bounds; FOR HIM's five lists became seven lines; the relay
replaced "restate in full" (kept only for a refuting review with no list) and "UNCHECKED" in
capitals; the self-started-review reminder moved from the reviewer duty to the relay.

## Results · What must come out on its own (never coded)

- After every review, the last thing he reads names what he asked, how Claude took it, what is
  done, what is not, and the questions that are his — checked live in his next real sittings in
  another project (this repo has the reviewer off by his 09-18 ruling).
- His next message after a review stops asking "where are we" (measured: 30 of 67 showed a break
  before) — measured again after a week of use.

---

# Part 2 · Mods (started 2026-10-11) — SHELVED the same day, nothing built

His words, 2026-10-11: "overall it doesn't sound i can get much out of mods. if you don't want to
build my turn end hooks that are the most expensive ones in time and token what is the point?",
then "Yeah, it sounds like we need to drop the mods for now and see what improvements we can do to
the reviewer." Why, measured: see DECISIONS.md 2026-10-11. The cards below stay as the record of
the study; none of them is to be built unless he asks again. One correction to the cards: turn-end
was ruled out on "the record is too big for a mod to read", which was wrong — a mod hears every
event live and never needs to read the record. It stays out because its wait is the judge thinking
(92% of 61.6 min in 30 days), which a mod does not speed up.

## Mods — his wants

Grouped by what he does or sees. Quotes are his, verbatim; nothing else here is.

**The ask**
- "what are claude mods? can you help me undderstand them and figure out if they can help in what i'm doing with my marketplace?" (2026-10-11)
- "sounds like a lot of the things i do and want can be supported better with mods. Can you explain which ones and how?" (2026-10-11)
- "I wanna do it for the parts that will benefit and jump on the mod train" (2026-10-11)

**What the parts are for**
- "i just want a good way to chat into claude freely and have my vision made and progress captured." (2026-09-17)
- "I don't know if it's working. And I, I don't really understand how they work." (2026-10-06)
- "I've lost track of what's built and how it works. And I, I feel kind of helpless." (2026-10-06)
- "this cannot be poitning me to files. it needs to be giving me eveyrhting i need in a digestible manner within this environment" (2026-09-08)

**Rules the build keeps**
- "we go for quality, not necessarily speed" (2026-08-23)
- "if you just add the line somewhere, you're not gonna respect it." (2026-07-21) and "trying to gate this is a lost cause" (2026-09-21)
- "The engine works through the inbox without me — that is totally false. This can never happen." (2026-07-21)
- "decoupled things, proper, generic, generalized code. Things should be able to plug in. We should be able to swap something, some logic, some value, without affecting the whole game or having to edit the magic number." (2026-10-07)
- "while we create this we will need to be creating unit tests before we write the code. the code is then tested on them to see if we hit our targets." (2026-09-10) and "tests were bent to pass. This is unacceptable." (2026-10-01)
- "not just numbers but in general not speaking and doing things in my voice" (2026-07-27)

Claude's reading of "the parts that will benefit" (Claude's, from its 2026-10-11 answer that he
replied to): seeing what the plugins did, on screen and out of the chat; telling his typed words
from machine words by Claude Code's own label; sounds and pop-ups; the commit trailer; the
end-of-turn judge asking inside the conversation; one hook seeing a tool call and its result;
keeping his words through a conversation squeeze; the reviewer's record; the kb lookup tools
served by the mod. Not the skills, schema-scout, the note tracker or the glossary engine.

**Which plugins**
- "some of my plugins i don't use. leave them out for now i care about the ones i do uise" (2026-10-11)

Confirmed with him in plain words on 2026-10-11, after the plain list of six pieces: "some of my
plugins i don't use. leave them out for now i care about the ones i do uise". Claude's reading:
"use" = switched on here AND fired in his projects in the last 30 days (measured below);
essense-flow left out.

## Mods — what we saw (2026-10-11, before any design)

Engine facts, Claude Code 2.1.296, read in its own API declaration (the plugin-authoring skill's
types file) and probed with throwaway mods in the session scratchpad (`claude plugin validate`,
`claude plugin test`):
- E1 One plugin may carry a hooks module AND command hooks; validate accepts it and the chain is
  [managed hooks, hooks modules, the other settings hooks]. So a plugin can move only the hooks
  that gain and keep the rest. A module cannot stand in for its own plugin's command hooks alone
  (answering a classic event without next() silences every settings hook beneath). One module per
  plugin.
- E2 No minimum-version field exists (plugin.json / marketplace engines are ignored); what an older
  Claude Code does with "modules" is unknown (no old build on this machine).
- E3 Mod code: ES modules inside the plugin folder only; no Node built-ins, no JSON import, no
  dynamic import(). A CommonJS import PASSES validate and then fails to load — `claude plugin test`
  is the load gate, validate is not.
- E4 Node 22.17 here: an existing CommonJS test can require() an ES-module lib (probe passed). The
  old suites keep running on converted libs.
- E5 $.fs: read, write (creates dirs), list, exists, stat, ancestors. No append, no delete, no
  rename. 4 MiB per read or write. Project root: $.session.root(); home: $.env.get('USERPROFILE' |
  'HOME'); the plugin: $.plugin.root.
- E6 A hook's own time is 10 s; waiting inside a $ call does not count. $.model.complete has no
  default timeout; $.process.run up to 10 min.
- E7 Who sent a prompt: only prompt.submit carries origin.kind (composer = he pressed Enter,
  task-notification, peer, peer-send-message, sdk, plugin, schedule…). Classic UserPromptSubmit has
  only `source`, still rolling out. prompt.submit's `context` is read by the model, never shown.
- E8 Shown, never read by the model: turn.complete {text} (beneath the answer), $.ui.status (one
  line per plugin under the prompt), toast, log, Pane (every surface), AbovePrompt (terminal +
  desktop).
- E9 $.audio.play plays nothing in a Windows or Linux terminal (macOS only).
- E10 "EARLY ACCESS: this surface may change between releases without notice." (types file, line 4)

Measured on this machine:
- turn-end's tool record (checks.jsonl) is 16.9 MB in this repo, 5.1 MB in another: over E5's
  4 MiB, and E5 has no append.
- 58 of 770 conversations of the last 30 days are over 4 MiB (largest 57.5 MB): a mod cannot read
  the long working sessions' record, which turn-end's runner reads up to six times per fire.
- Today's who-sent guard: the same nine-phrase list in six files, held identical by repo-guard's
  machine-guard-drift detector; turn-end already reads `origin.kind` from the record and uses the
  phrases as fallback.
- essense-flow's next-step text is printed on Stop, where Claude Code sends plain output to the
  debug log: nobody sees it today.
- What he uses (2026-10-11, last 30 days, every project on this machine): switched on here —
  alert-sounds, kb, plain, plugin-toolkit, prism, statusline, steward, thorough-mode, turn-end,
  verifiability-lens; off — patterns, reuse-gate, session-lifecycle, the bundle; essense-flow and
  essense-autopilot not switched on at all, their six pipelines last touched April–June. Of his
  1,277 typed prompts: @prompt 25, @fc 9, @ship 4. Trace lines: turn-end 821 (5 projects), kb 298
  (3), verifiability-lens 48 (5). Steward models in 3 projects.
- Found on the way, not part of this work: essense-autopilot reads `.pipeline/reviews/sprint-<n>/`
  and `state.sprints`, which essense-flow does not write (it writes `.pipeline/review/sprints/<n>/`
  and has no `sprints` key), and it writes a `session` key essense-flow's state reader warns about.

## Mods — which parts gain, after the facts (Claude's reading)

Move:
- thorough-mode's prompt hook (who-sent label) and its kickoff check (one hook sees the save and
  its result, no state file).
- kb's prompt hook (who-sent label, both channels); its lookup tools served by the mod (no
  separate process; anchored to the project root — the server uses the launch folder today).
- NEW in the statusline plugin: what the plugins did this turn, in plain words, beneath the answer
  and in a panel.
- NEW in kb: his own messages kept word for word through a conversation squeeze.
- NEW in plain: no commit trailer, on any machine plain is installed on, without a settings edit.

Stay as they are, and why:
- turn-end's runner: the long sessions' record is too big for a mod (58 of 770); its tool record
  needs append and is 16.9 MB. The judge-inside-the-conversation idea waits with it.
- alert-sounds: E9, no sound on Windows.
- verifiability-lens's recorder: works, gains nothing.
- patterns, reuse-gate: turned off on his machines by his own setup check.
- steward's briefing, the statusline's main line: nothing to gain.
- essense-flow, essense-autopilot: he does not use them — "leave them out for now" (2026-10-11).

## Mods — C0 · the whole logic, top down — one job each

Nothing he sees happen is a component. "Helper reports no longer get hook text", "he can see it
working" are results (see Results).

1. **Controllers**
   - Event adapter (each moving plugin's hooks module) — turns Claude Code's events into the
     plugin's own inputs.
   - Sender label (one per moving plugin) — names who sent a prompt from Claude Code's origin.
2. **Actuators**
   - Model note — hands Claude text for one prompt (prompt.submit `context`).
   - Person display — puts text in front of him that Claude never reads (beneath the answer, the
     status line under the prompt, a panel).
   - File port — reads and writes the plugin's files ($.fs in the mod, fs in the node tests).
   - Squeeze note — adds words to a squeeze's instructions (session.compact).
   - Attribution text — answers the commit trailer (attribution.text).
3. **The parts that answer** (existing rules moved unchanged into ES modules, plus two new)
   - thorough-mode: the modifier table; the kickoff contract.
   - kb: the ranker, the digest shaper, the cap; the lookup tools' query/read/overview.
   - Activity sentences (NEW) — turns this turn's trace lines into one plain sentence per plugin.
   - His-words log (NEW) — keeps the text of each prompt the label names as his, this session.
4. **Readers**
   - The activity line and panel (statusline mod) — shows the activity sentences.
   - harness-stats, the reviewer — unchanged; they read the same trace files.
5. **Central places**
   - Trace schema v1 — the only thing the activity sentences read; every plugin already writes it.
   - The sender table — origin.kind → person / helper / other session / schedule / machine; one
     copy per plugin (plugins install alone), held identical by a drift test like trace-line's.
   - The mod contract (plugin-toolkit references, NEW) — the ports, the sender table, the test
     shape; written once, every moving plugin follows it.
   - Each plugin's own numbers — its existing bounds, unchanged; new ones (the panel's room, the
     file cap) in that plugin's defaults.

```mermaid
flowchart TD
  subgraph Controllers
    EA[event adapter: per plugin]
    SL[sender label]
  end
  subgraph Actuators
    MN[model note]
    PD[person display]
    FP[file port]
    SQ[squeeze note]
    AT[attribution text]
  end
  subgraph Parts[The parts that answer]
    TM[thorough-mode rules]
    KB[kb rules + lookup tools]
    AS[activity sentences]
    HW[his-words log]
  end
  subgraph Readers
    PANEL[activity line + panel]
    HS[harness-stats, reviewer]
  end
  D[(trace schema v1; sender table; mod contract; plugin numbers)]
  EA --> SL
  SL --> TM --> MN
  SL --> KB --> MN
  SL --> HW --> SQ
  FP --> KB
  FP --> AS --> PANEL --> PD
  EA --> AT
  D -.-> SL
  D -.-> AS
  D -.-> FP
  FP -.-> HS
```

**Two jobs today** (in the parts that move; each splits as it moves):
- thorough-mode kickoff-check.js: probe AND check, split on the event → one tool.call hook that
  awaits the save; the probe's state file retires.
- thorough-mode kickoff-contract.js: text constants AND an fs probe for `.steward` → constants
  stay in the core; the probe goes through the file port.
- kb-pull.js: hints AND digest → two cores behind one prompt.submit hook, each with its own
  admission from the sender table (helpers get the digest only — Claude's 2026-10-01 choice, kept).
- kb mcp server: server AND the trace writer the hooks import → trace writer stays in lib; the
  tools become mod tools over the same query core.

**Design checks**
- Every card's one job has no "and": yes (the kickoff check, kb-pull and the mcp server were split
  above).
- No card is named after a result: yes.
- Every number in one central place: sender table, trace schema, each plugin's defaults; the 4 MiB
  and 10 s are the engine's and are named in the mod contract, never copied into logic.
- Swap check: each core is tested under node with a plain file port (an in-memory map) and under
  `claude plugin test` with the $ port; the activity sentences fall back to a generic sentence for
  any trace line no sentence-maker knows (a new plugin shows up the day it writes a line).
- Every want reaches a card: see "Every want" at the end of the cards.

## M1 · Mod test gate — the repo's sweep runs every mod's tests

**One job**
Make test-all run `claude plugin test` on every plugin that has a hooks module.

**What we need — his words**
- "the code is then tested on them to see if we hit our targets." (2026-09-10)

**What we saw**
- E3: validate passes code that will not load; only `claude plugin test` catches it.
- test-all discovers suites by shape through its suite-runners registry.

**The logic, in order**
1. A plugin whose hooks/hooks.json names `modules` is a mod unit.
2. Run `claude plugin test <plugin dir>`; exit code is the verdict, as for every runner.
3. `claude` missing → a counted could-not-run, never green.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: plugin-toolkit lib/suite-runners registry (one new entry). Numbers: none.

**Tests written first, from his words**
- A fixture mod with a passing test → green; a failing test → red; a CommonJS import → red; no
  `claude` on PATH → could-not-run.

Status: new · 2026-10-11

## M2 · Sender label — names who sent a prompt

**One job**
Map Claude Code's origin.kind to one of: person, helper, other session, schedule, machine.

**What we need — his words**
- "not just numbers but in general not speaking and doing things in my voice" (2026-07-27)

**What we saw**
- E7; six copies of the nine-phrase guess today.

**The logic, in order**
1. composer, bridge → person. task-notification → helper. peer, peer-send-message → other session.
   schedule / loop kinds → schedule. Everything else (sdk, plugin, unclassified, a kind not in the
   table) → machine.
2. An unknown kind is never person.

**Retires**
- The nine-phrase list in each plugin that moves (thorough-mode, kb-pull, context-inject). The
  repo-guard detector keeps guarding the copies that stay (turn-end fallback, patterns, plain check 06).

**Plugs in at / its numbers live in**
- Seam: senderOf(origin) in each moving plugin's lib/sender.js (pure). Numbers: SENDER_TABLE.

**Tests written first, from his words**
- Each kind → its sender; an unknown kind → machine; the copies in every plugin are identical
  (drift test discovering lib/sender.js by shape).

Status: new · 2026-10-11

## M3 · thorough-mode in a mod

**One job**
Run thorough-mode's prompt rules and kickoff check from the mod instead of three command hooks.

**What we need — his words**
- "I wanna do it for the parts that will benefit and jump on the mod train" (2026-10-11)

**The logic, in order**
1. prompt.submit: sender ≠ person → next(e) untouched. Person → the modifier table's text for each
   @word, added to `context`.
2. tool.call on Write/Edit/MultiEdit into `.claude/prompts/*.md`: note whether the file existed
   before, await next(e), then run the kickoff contract on the saved text; missing lines → the
   rules handed back the way the Post hook does today (full once per file per session, short after).
3. Trace line through the file port, same schema and decisions as today.

**Retires**
- hooks/thorough-mode.js, hooks/kickoff-check.js as hooks; the home-side kickoff-check.json probe
  state; the plugin's marker copy.

**Plugs in at / its numbers live in**
- Seam: hooks/register.ts → lib cores. Numbers: the existing constants, unchanged.

**Tests written first, from his words**
- Person + "@ship" → the ship text in context; helper/peer/schedule + "@ship" → nothing; no @word →
  nothing; a kickoff saved without its three lines → the rules once, then short; one saved
  complete → nothing; an earlier sitting's kickoff → left alone. The old suites' expectations
  carried over unchanged (what each checked, not how it spawned).

Status: new · 2026-10-11

## M4 · Activity sentences — what each plugin did this turn

**One job**
Turn this turn's trace lines into one plain sentence per plugin.

**What we need — his words**
- "I don't know if it's working. And I, I don't really understand how they work." (2026-10-06)
- "this cannot be poitning me to files. it needs to be giving me eveyrhting i need in a digestible manner within this environment" (2026-09-08)

**What we saw**
- Every plugin that does something per turn already writes trace schema v1 lines with
  session_id + prompt_id under `.claude/<plugin>/trace.jsonl`.

**The logic, in order**
1. Read `.claude/*/trace.jsonl` lines for this session's latest prompt (file port; tail only, under
   the mod contract's read cap).
2. Group by plugin; each group goes to the sentence-maker registered for its plugin + what fired;
   none registered → "<plugin> ran (<decision>)".
3. Silent plugins say nothing; a turn where nothing ran says "no plugin acted".

**Retires**
- Nothing (new).

**Plugs in at / its numbers live in**
- Seam: SENTENCES registry (one entry per plugin+kind, drop-in). Numbers: the panel's room in
  statusline defaults.

**Tests written first, from his words**
- Lines from each writer's own examples() → a sentence with no path, id or version in it; an
  unknown writer → the generic sentence; another prompt's lines → left out.

Status: new · 2026-10-11

## M5 · Activity line and panel (statusline mod)

**One job**
Show the activity sentences to him beneath each answer, with a panel for the whole session.

**What we need — his words**
- "I've lost track of what's built and how it works. And I, I feel kind of helpless." (2026-10-06)

**The logic, in order**
1. turn.complete (main loop only, no agentId): read the sentences, answer {text} beneath the answer.
2. A command opens the panel listing each turn's sentences this session.
3. Never adds anything Claude reads.

**Retires**
- Nothing.

**Plugs in at / its numbers live in**
- Seam: statusline hooks/register.ts. Numbers: statusline defaults.

**Tests written first, from his words**
- turn.complete with trace lines present → text beneath, no paths; a subagent's turn → nothing;
  the panel command → opens; nothing ever added to context.

Status: new · 2026-10-11

## M6 · kb in a mod (prompt hook + lookup tools)

**One job**
Run kb's per-prompt hints and digest, and serve its lookup tools, from the mod.

**What we need — his words**
- "i just want a good way to chat into claude freely and have my vision made and progress captured." (2026-09-17)

**The logic, in order**
1. prompt.submit: admission per channel from the sender table (person → hints + digest; helper or
   other session → digest only; else nothing); each channel's core as today; its own bound.
2. $.tool.register kb_query / kb_read / kb_overview (isDeferred false) answered by the same query
   core over the file port, rooted at $.session.root().
3. Per-session state in $.state where today it is a home-side file per session.

**Retires**
- kb-pull.js as a hook; the MCP server process (after the mod tools are proven); the plugin's
  marker copy. kb-session-start stays a command hook (it deletes a file; E5 has no delete).

**Tests written first, from his words**
- The existing kb-pull / origin expectations, re-expressed per sender kind; each tool → the same
  answer the server gives today for the same corpus.

Status: new · 2026-10-11

## M7 · His-words log and squeeze note (kb)

**One job (log)** Keep the text of each prompt the label names as his, this session.
**One job (note)** At a squeeze, ask that those messages be kept word for word.

**What we need — his words**
- "not just numbers but in general not speaking and doing things in my voice" (2026-07-27)

**The logic, in order**
1. prompt.submit, sender = person → append the text to this session's log ($.state).
2. session.compact → next({ ...e, instructions: e.instructions + the keep-verbatim note + the
   log, within the note's cap }).

**Tests written first, from his words**
- Two person prompts and a helper report → the log holds the two; a squeeze → the note carries
  both verbatim; over the cap → newest kept, the cut named.

Status: new · 2026-10-11

## M8 · essense-flow in a mod

**One job**
Run essense-flow's phase block and next step from the mod.

**The logic, in order**
1. prompt.submit, sender = person, `.pipeline/` present → the phase block into `context`.
2. turn.complete (main loop) → the next-step line beneath the answer (today it reaches no one).

**Retires**
- context-inject on UserPromptSubmit; next-step.js as a Stop hook; the plugin's marker copy.

Status: new · 2026-10-11

## M9 · Commit trailer (plain)

**One job**
Answer the commit attribution text with nothing.

**What we need — his words**
- His personal rule: "Do NOT add \"Co-Authored-By\" lines to commits".

**The logic, in order**
1. attribution.text, kind commit → { text: "" }. Other kinds untouched.

**Tests written first**
- commit → ""; pr → unchanged.

Status: new · 2026-10-11

## Mods — every want reaches a card

- the ask, "the parts that will benefit": M3, M5, M6, M7, M8, M9; the rest named with why.
- chat freely / not in my voice: M2, M3, M6, M8.
- vision made: M3 (his modifiers only when he typed them).
- progress captured: M6, M7.
- I don't know if it's working / lost track / no files: M4, M5.
- tests before code: M1 and every card's tests.
- decoupled, swap a part: the file port, the sender table, the sentence registry.
- quality over speed: no part moves for speed; turn-end stays because moving it would lose the
  long sessions.
- never works without him: no part uses $.prompt.submit.

## Results · what must come out on its own (never coded)

- A helper's report gets no thorough-mode, kb hints or essense-flow text: from M2 + M3/M6/M8 —
  checked by a real helper report in a newly opened window.
- He can say what his plugins did on his last turn without opening anything: from M4 + M5 —
  checked by his own next sitting.

## Next window

(written when this window ends)

# Part 5 · One deciding window and its helpers (started 2026-12-22)

## Helpers — his wants

1. "we will from now on work under the rule that this main session will be the brain using fable model and it will use workers of opus to do any work necessary. the brain makes deceisions with only the important context. take this rule that will be propagated into future sessions" (2026-12-06)
2. "you spent hours testing but your tests are very bad apparently and useless, you need to cut down on the number of low impact tests and make them overall more effective." (2026-12-10)
3. "Lets incorporate this into the way we work here" (2026-12-15), under a list he pasted: smaller jobs; the reader before the code, not after; no reader for small low-risk fixes; fewer, bigger landings; fewer no-news replies.
4. "I don't know what you're talking about" / "I'm not quite sure what's the 2 plus you're talking about" (2026-12-20); "not sure what that is", "not sure what this means" (2026-12-22): answers to Claude's numbered questions.
5. "the tests are there to help you understand if you hit the marks, not be obstacles or soemthing you can sidestep. if what they are testing is valid or changed then you don't need to ask" (2026-12-22)
6. "sounds good lets do it along with anything else you might think i could benefit from based on the way i work" (2026-12-22), to Claude's three: checks that follow the helpers; questions he can answer cold; his way of working written once for every project.

Standing: "tests were bent to pass. This is unacceptable." (2026-10-01); "i like the review outside of the turn" (2026-10-13); "trying to gate this is a lost cause" (2026-09-21).

## Helpers — what we saw (2026-12-22, every session since 11 Nov; auto-chess measured closest)

- 448 general helpers against 315 messages in all windows; five projects carry the brain-and-helpers wording, typed again each time.
- December, auto-chess: 27,207 commands by helpers, 535 by the windows; of test and check runs 1,984 against 26. Every helper line carries its window's session id, and turn-end drops them all (evidence.js isHelperLine; duties read the window's own calls).
- The reviewer was put off at 600 of 779 stops because some helper was running (668 stops had one). On 22 Dec it reported it could see 3 of 8 runs and 4 of 7 changed tests.
- The changed-tests notice: 170 notices, 666 lines, 594 about files no call of the window touched, 243 repeats in the same window. Causes: the change's key holds the worktree's name, so one change is new again in each copy and after each merge; half-done tests are told while the helper still works; a branch brought up to date shows everyone's old work; a second window's work is told in the first.
- Answering end-of-turn asks took 440 of 2,314 model calls in six windows.
- 11 of 27 questions in three exchanges came back as not understood.
- After his 15 Dec list, helpers past 400,000 tokens went from 56 of 174 to 26 of 270.
- A helper's whole transcript is `<window>/subagents/agent-<id>.jsonl` with a `.meta.json` (description, type). It ends on a SubagentHandback call or an end_turn text; a resumed one goes on in the same file. 129 files = 507 MB parse in 4.2 s, so finished ones are read once and kept.

## H0 · C0 — the work of a window, top down — one job each

1. **Controllers**
   - Reviewer duty (quality-lens) — decides when a review is asked.
   - Changed-tests duty (test-integrity) — decides when a changed test is told.
   - End-of-turn check (self-check) — decides whether the window's own change was checked.
2. **Actuators**
   - Helper-jobs section (quality-lens brief) — puts finished jobs into the reviewer's file.
3. **The parts that answer**
   - Helper record (lib/helper-work.js, NEW) — what each finished helper of this window changed and ran.
   - Work ledger (lib/work-ledger.js, NEW) — which files each window's work touched, on disk.
   - Whose change (lib/whose-change.js, NEW) — names who made a change.
   - Call reader (lib/transcript-calls.js, split out of context.js) — one tool call from a record.
4. **Readers** — the reviewer (its instructions name the new section); the trace.
5. **Central places** — SMALL_JOB (helper-work.js), MAX_REVIEWS_PER_REQUEST (quality-lens), BUDGET (quality-lens), retention (session-files.js); his words for the way of working (plain's his-words sections).

```mermaid
flowchart TD
  subgraph Controllers
    QL[reviewer duty] 
    TI[changed-tests duty]
    SC[end-of-turn check]
  end
  subgraph Parts
    CR[call reader] --> HW[helper record]
    HW --> WL[work ledger: files per window]
    HW --> WC[whose change]
    WL --> WC
  end
  HW --> QL
  HW --> SC
  WC --> TI
  QL --> JS[helper-jobs section] --> RV[the reviewer]
  TI --> RV
```

**Two jobs today, and how they split**
- extractTurn both walks records and turns a tool_use into a call → the call reader takes the second.
- test-integrity's key says both "which change" and "which copy" → the key is the change; the copy is only where it was seen.

**Design checks**
- No card has an "and" in its one job; none is named after a result ("fewer interruptions" and "nothing goes unreviewed" are results).
- Numbers: each in the one place named above.
- Swap check: with no subagents folder the helper record is empty and every duty behaves as before (a test runs each duty with it empty); the ledger is a plain directory of files a test can hand in.
- Wants → cards: 1 → H8; 2, 3 → H1, H4, H8; 4 → H7; 5 → H5, H8; 6 → H4–H8, H9 (fresh look), H10 (closing words).

## H1 · Helper record — what a finished helper changed and ran

**One job**
Give, for each finished helper of this window, its changed files with times and its runs.

**What we need — his words**
- "it will use workers of opus to do any work necessary" (2026-12-06)

**What we saw**
- See above: the record exists per helper; nothing reads it.

**The logic, in order**
1. List `agent-*.jsonl` in the window's subagents folder last written since a day before his message (a job may still wait for its review, or be merged only now; a helper launched before /clear is looked up by id in the sibling windows' folders).
2. Finished = the last assistant record is an end_turn or a SubagentHandback, with no later message to it. Not finished → skipped, never parsed further.
3. Read its ordered calls (call reader) and hand them to lib/evidence.js exactly as a window's: the same rules say what is work and what is a check.
4. A job = { id, description, type, startedAt, finishedAt, changes [{target, at}], runs, testsFirst, redBeforeCode }. A reviewer, or a helper that changed no work, is no job but its runs still count as runs.
5. A finished helper's record is kept by file size and time (work ledger); a resumed one is read again.
6. Small job = at most SMALL_JOB.MAX_FILES files and no test file.

**Retires**
- Nothing in code; "helpers' own transcripts stay out of reach" (R7) no longer holds.

**Plugs in at / its numbers live in**
- Seam: jobsOf(ctx). SMALL_JOB in the module.

**Tests written first, from his words**
- tests/helper-work.test.js: a finished helper's edit and test run are listed with times; a running one is not; a resumed one is not until it ends again; a steward helper (only `.steward/`) is no job; a helper's worktree file counts; tests-first and red-first read from its order; no folder = no jobs; a finished record is not parsed twice.

## H2 · Work ledger — the files each window's work touched

**One job**
Keep, per window, the files its work touched, on disk.

**The logic, in order**
1. After each fire the adapter writes `.claude/turn-end/work/<session>.json`: the window's own changed files, and each finished helper's record.
2. Reading: this window's file is H1's memory; the other windows' files, written since his message, answer "did another window do this?".
3. Pruned with the other per-window files.

**Retires** — nothing. **Plugs in at** — read/others/write; retention in session-files.js.

**Tests written first**
- tests/work-ledger.test.js: write then read back; others() lists another window's files, not this one's, and not one untouched since his message; a torn file is no ledger, said on stderr.

## H3 · Whose change — names who made a change

**One job**
Name who made a change to a file: this window, one of its helpers, another window, or unknown.

**The logic, in order**
1. Compare by the path inside the repository, so a worktree copy and the merged file are one file.
2. This window's own calls → window; a finished job of this request → that helper; another window's ledger → other window; else unknown.

**Tests written first**
- tests/work-ledger.test.js (its second half): one test per answer.

## H4 · Reviewer duty — asked per finished job

**One job**
Decide when a review is asked.

**What we need — his words**
- "sounds good" to Claude's "The reviewer checks each finished job instead of waiting for silence" (2026-12-22); no reader for small low-risk fixes (2026-12-15).

**The logic, in order**
1. The work of a request = the window's own changes + its finished helper jobs.
2. Unreviewed job = finished after every finished, not-lost review of the window started, and not already asked about (kept by the job's own key, so his next message never drops it).
3. While the reviewer runs: wait (so jobs that finish meanwhile share the next review).
4. While other helpers run: ask once REVIEW_BATCH.JOBS (3) jobs that are not small wait, or one has waited MAX_WAIT_MS (30 min); otherwise wait. Why grouped: replayed over five real windows, one review per job is 119 passes, grouped is 76 for the same 160 jobs (15 really ran).
5. When nothing runs: ask for whatever is unreviewed, small jobs included.
6. Bound: a file is reviewed at most MAX_REVIEWS_PER_REQUEST times per request; when every unreviewed file is at the bound, say it stays unchecked.
7. The brief gains HELPERS' WORK: per job its description, files, its checks after its last change (or "none"), tests-first facts.

**Retires**
- "any running helper puts the review off"; the bound per request (a count of reviews, whatever they covered).

**Tests written first**
- tests/helper-review.test.js: job done while another runs → asked; small job → waits, then asked at quiet; reviewer running → waits; asked once per finish; a second job after a review → asked again; the fourth pass over the same file → unchecked line, a new file → still asked; the brief names the job, its files, its runs; no helpers → as before.

## H5 · Changed-tests duty — told once, when the work is finished

**One job**
Decide when a changed test is told.

**What we need — his words**
- 2026-10-01 and 2026-12-22 (wants 5 and standing).

**The logic, in order**
1. One change = one key, whichever copy it is seen in.
2. The window's and finished helpers' changes are told, each line naming the helper; once.
3. Unknown changes while helpers still run: held (a half-done test is not news).
4. Another window's: never told here (its own check tells them).
5. Unknown when nothing runs: told, marked as nobody's known work, unless another window worked here since his message (then held: the reviewer gets the count, and other lines carry it).
6. The ask: say what it checked and what it checks now; do not ask him whether to keep it when the behaviour was changed on purpose; never loosen a test to get work past it.
7. Locked tests: unchanged.

**Tests written first**
- tests/helper-tests-told.test.js, one per step.

## H6 · End-of-turn check — a helper's check counts

**One job**
Decide whether the window's own change was checked.

**The logic, in order**
1. As today; and a finished helper's check that started after the window's last change is a check after it.

**Tests written first**
- tests/helper-review.test.js (its last part): window edits code, a helper then runs the tests → satisfied; the helper's run was before the edit → still asked.

## H7 · Questions he can answer cold (plain, the reply style)

**One job**
Say what a question to him must carry.

**The logic** — each question stands alone: what he would see today, what would change, Claude's guess; names from the work are explained or left out; only what is his is asked (feel, look, behaviour, money, order); what he could not know is decided and told in one line.

**Retires** — the style's point 3 as it stands.

**Tests** — plain's style test: the point is there, the old one is not, the file's size bound holds.

## H8 · His way of working (plain, his personal instructions)

**One job**
Carry his brain-and-helpers words to every project on a machine.

**The logic** — a "(his words)" section like his other rules, put in place by the setup check, so the reviewer judges it too; smaller jobs in it; his 22 Dec words on tests added to the tests rule.

**Tests** — plain's check tests, as for checks 09, 15, 16.

## H9 · Fresh look (plain, a new how-to that starts on his words)

**One job**
Turn "we have a new model, take a look" into his open requests and gripes, read from his own messages.

**What we saw** — the same ask typed in six windows on 11 Nov and five on 21–22 Dec; twice the answer was a plan he had already turned down.

**The logic** — a script lists his own messages (never helpers', never machine text) for this project since a date; the how-to: group what is still open, check each against what is really there, leave out what he turned down, answer short, fix what was agreed and is broken.

**Tests** — the script on a fixture: his typed and mid-turn messages in, helper reports and command output out.

## H10 · Closing words (plain, the close skill)

**One job**
Start the closing on the words he really uses.

**What we saw** — "prepare to go the next session", "i wanna clear the session and continue work in a new one", "prepare a prompt to kickoff the enxt session" (Dec).

**Tests** — the description holds them (tests/close.test.js).

## H11 · Side by side (his instructions, the next window's note, the project's task list)

**One job**
Let everything that can move, move at the same time, in any project.

**His words** (2026-12-28) — "What ideally would happen is more parallelization so my requests don't stay back. ideally work that can happen in parallel would and it should be the work of the "brain" to handle this and maximize parallelization. And if we can bunch things up like reviews and tasks that are close by or affect the same thing again should be tasked correctly." And: "the point is not to do it for this specific case but figure out how to do it generalized".

**What we saw** — his three sessions of 27 Dec mostly had one or two helpers going. The note each window leaves said "go step by step", and each task list was "Ordered next tasks", worked from "the top task": every project began as a queue.

**The logic**
1. For everything waiting: what it touches, what it needs first.
2. Same place → one job, one review. Nothing shared → start now. One busy part shared → only that part waits. One thing only one job can use → taken in turns.
3. The main window sorts (his personal instructions, plain's check 17); the closing note and the task list carry the two facts so the next window need not work them out again.
4. Sort again when a helper finishes or he asks for something.

**Tests** — plain's check 17 and close tests; steward's side-by-side test. They hold the words; only his next sessions show whether windows follow them.

## Helpers — results · What must come out on its own (never coded)
- Every finished job is reviewed while others still run. Replay: how many finished jobs of the December auto-chess windows get a review ask.
- He is told a changed test once. Replay: asks and lines, before and after.
- The deciding window spends its effort on his work.
