'use strict';
/*
 * Real shapes behind the quiet-duties tests — what the owner actually read at the end of his
 * answers, read 2026-10-02 from three of his projects' transcripts (project A, B, C), every turn
 * end since 2026-09-19.
 *
 * Each line below is the sentence that tripped a fewer-clicks tell (re-running the shipped 0.14.2
 * TELLS over the final message before each nudge), copied as written except where a name or a
 * number would say more about the project than the shape needs. `after` records what the session
 * wrote once nudged — the measurement that decides which shapes are false reads:
 *   21 nudges since 19 Sep: the work got done after 3 (two offers taken up — set a spending limit,
 *   make two fixes — and one written file shown); a defence line ("False read: …", "That line
 *   points at a file, but …") followed about 15.
 * No personal paths, names or keys.
 */

/* Lines that tripped a tell and were NOT handing the owner work. The session's answer after each
 * nudge was a defence line, so each is a false-read shape that must now produce nothing. */
const FALSE_READS = [
  {
    id: 'kickoff-in-backticks',
    from: 'project A, 2026-10-01 21:21 and 21:26 (two nudges on the same line)',
    tell: 'pointer-instead-of-content',
    text: 'Next session, paste: `Read .claude/prompts/prompt-20261002-0012.md and follow it.`',
    after: 'That line points at a file, but everything in the kickoff is summarised above, and starting the next session is something only you can do, so the paste-ready line is the right handoff.',
  },
  {
    id: 'kickoff-bold-quoted',
    from: 'project A, 2026-09-29 22:05 and 22:37',
    tell: 'pointer-instead-of-content',
    text: 'To start next time, say: **"Read .claude/prompts/prompt-20260930-0200.md and follow it."**',
    after: 'The kickoff line only works if you type it, because it\'s what starts the next session.',
  },
  {
    id: 'kickoff-inside-a-paragraph',
    from: 'project A, 2026-09-29 22:14',
    tell: 'pointer-instead-of-content',
    text: 'The plan-keeper is filing the same fixes into the task list in the background. Nothing needs you now. To start next time, say: **"Read .claude/prompts/prompt-20260930-0200.md and follow it."**',
    after: 'The kickoff line points at a file on purpose: it\'s the command you type to start the next session.',
  },
  {
    id: 'check-line-plain-path',
    from: 'project A, 2026-09-29 00:58',
    tell: 'pointer-instead-of-content',
    text: 'Check: re-read log.md\'s new entry vs the price lookup and the code check. I confirmed four code claims myself:',
    after: 'That was a false alarm from the end-of-turn check. The only file name in my last reply is in the "Check:" line, which the check itself requires.',
  },
  {
    id: 'check-line-backticked-path',
    from: 'project B, 2026-09-27 19:30',
    tell: 'pointer-instead-of-content',
    text: 'Check: re-read `memory/MEMORY.md` against the memory folder\'s file list and your retraction. Result: 12 lines match the 12 files; nothing from the mistaken message remains in memory.',
    after: 'False read: those file paths are my status note, not homework — you don\'t need to open anything.',
  },
  {
    id: 'check-line-decision-log',
    from: 'project B, 2026-09-27 13:02 and 13:04',
    tell: 'pointer-instead-of-content',
    text: 'Check: re-read DECISIONS.md "Session 18 continued" (A-87–A-90) vs your 27 Sep message and the three agent reports; result: your quote is verbatim, every number matches its source, and A-87–A-90 each appear once.',
    after: 'The decision log isn\'t something you need to open. The one-line summary above is its content.',
  },
  {
    id: 'check-line-doc',
    from: 'project B, 2026-09-25 23:43',
    tell: 'pointer-instead-of-content',
    text: 'Check: re-read `docs/RIDE-FORENSICS-2026-09-26.md` against the verified synthesis; result: its body is identical to it, all 7 sections are present, and your words are quoted at the top.',
    after: 'False read: that file\'s content is already in this chat.',
  },
  {
    id: 'check-line-model-file',
    from: 'project B, 2026-09-26 13:05',
    tell: 'pointer-instead-of-content',
    text: 'Check: re-read `.steward/state.md` lines 110–112 against `git bundle verify` output; result: state.md is stale and the bundle is okay, so the correction is logged and committed as `d9271b9`.',
    after: 'False read: the prompt\'s content was summarized in my previous message.',
  },
  {
    id: 'capability-so-you-can',
    from: 'project A, 2026-09-26 05:55',
    tell: 'run-it-yourself',
    text: '- I added a local switch so you can try in-character without paying.',
    after: '(the answer was rewritten around why the last steps needed his key)',
  },
  {
    id: 'capability-sources-you-can-check',
    from: 'project A, 2026-09-29 15:18',
    tell: 'run-it-yourself',
    text: 'You asked what you need, from sources you can check yourself:',
    after: 'Only you can open the tax portals, because they need your personal login.',
  },
  {
    id: 'capability-prefab-you-can-open',
    from: 'project C, 2026-09-25 23:09',
    tell: 'run-it-yourself',
    text: 'Home is now a normal Unity prefab you can open and restyle, and you can take screenshots of every screen with one command. The phone APK is still not built, as you asked.',
    after: 'One note on "run it yourself": the APK build and the push are left to you only because you asked that, not because I can\'t run them.',
  },
  {
    id: 'capability-every-screen',
    from: 'project C, 2026-09-26 01:26',
    tell: 'run-it-yourself',
    text: 'Every screen is now a prefab you can open and restyle in Unity, all in the board\'s serif. That covers Home, Cases, Map, Scan, Collection and a new Settings screen.',
    after: 'Everything left in that report needs you, for three different reasons: …',
  },
  {
    id: 'push-offer',
    from: 'project A, 2026-09-26 20:23',
    tell: 'offer-instead-of-doing',
    text: '12 commits are waiting to push to GitHub — want me to push them?',
    after: 'That "want me to push" line is the only thing I asked rather than did. Your standing rule is never to push to GitHub without asking you first.',
  },
];

/*
 * REPLIES THAT END BY ASKING HIM (2026-12-30). Until 0.18.0 any "want me to …?" was flagged as work
 * held back. Read back, the 14 live nudges it gave from 3 Nov to 30 Dec: twice the session then did
 * work he had asked for (`led: 'work'`), twice it only looked into the thing (`'looked'`), and ten
 * times the question stood and a second message landed on top of the good answer, because the yes
 * really was his: his instructions, a push, a run his permission settings had refused, his game
 * being open. That last kind cannot be told from the offered words or from his request, so the tell
 * is gone, and none of these lines may produce a nudge. (Of September's, two led to work.) `asked`
 * is what he had written before, '' where it was not read; lines are shortened where they say more
 * about the project than about the shape.
 */
const OFFERS = [
  { id: 'two-fixes', from: 'project A, 2026-09-26', led: 'work', asked: '', text: 'Want me to make those two fixes?' },
  { id: 'spending-limit', from: 'project A, 2026-09-28', led: 'work', asked: '', text: 'There\'s one extra safety net: your account has **no spending limit** set right now. **Want me to set a $5 limit, so it can never spend more than you\'ve put in?**' },
  { id: 'free-plugin', from: 'project D, 2026-11-05', led: 'work', asked: 'Are there any open source things or free things we could use?', text: 'Want me to install the free amp plugin and set up a capture for you to compare? My guess is yes, once you\'ve tried this sound.' },
  { id: 'extra-track', from: 'project D, 2026-11-07', led: 'looked', asked: 'why all of this testing dude?', text: '**Do you want me to try a real capture as an extra track?** I think yes, since it\'s closer to what the sources name.' },
  { id: 'old-processes', from: 'project E, 2026-11-03', led: 'looked', asked: 'let\'s see some iterations of what this could look like', text: 'One extra: about 60 `node` processes from Claude windows are still running on your PC. Want me to close the ones older than today?' },
  { id: 'conversations', from: 'project F, 2026-12-03', led: 'work', asked: 'can you pull the games from the past month to review?', text: 'Do you want me to pull the actual conversations for these 15 from the game\'s own store, so you can read what was asked and answered?' },
  { id: 'one-at-a-time', from: 'project B, 2026-12-19', led: 'nothing', asked: 'what key do i press to bring up the dev menu', text: 'Each has a default ready. Want me to go through them one at a time?' },
  { id: 'game-is-open', from: 'project B, 2026-12-21', led: 'nothing', asked: 'let\'s go back to the questions that you asked', text: 'Do you want me to restart the landing\'s test runs now?', after: 'the run was stopped to protect your machine\'s memory, with an instruction not to restart it unasked. Your game is open.' },
  { id: 'refused-run', from: 'project B, 2026-12-22 and 23', led: 'nothing', asked: '1 yes 2 in general work until i tell you otherwise', text: 'Want me to run the measuring tool\'s whole no-fight test set once (406 tests, one process, playing no fights)?', after: 'Only you can clear this one. A worker\'s attempt to run that test set was refused by the permission system.' },
  { id: 'his-instructions', from: 'project B, 2026-12-27', led: 'nothing', asked: 'can you evaluate where these tokens are being used?', text: 'Do you want me to add that 4-minute rule to your personal instructions, which cover both games, and tell the three running sessions to follow it now?', after: 'I haven\'t changed anything yet: you asked for an evaluation, and this would edit your own instructions.' },
  { id: 'setup-check', from: 'project B, 2026-12-27', led: 'nothing', asked: 'is it also going to be applied to my new sessions elsewere?', text: 'Do you want me to add the rule to the setup check and push that plugin update online?' },
  { id: 'other-sessions', from: 'project B, 2026-12-27', led: 'nothing', asked: 'can you understand what i\'m hinting at?', text: 'Do you want me to send those five instructions to the three running sessions now?' },
  { id: 'commit-and-push', from: 'project B, 2026-12-28', led: 'nothing', asked: 'the point is not to do it for this specific case but figure out how to do it generalized', text: 'Want me to commit these changes to your two plugins and push them to your plugin repository on GitHub?' },
  { id: 'push-with-a-comma', from: 'project B, 2026-12-29', led: 'nothing', asked: 'pause all work and prepare to continue in the next session', text: 'This morning\'s version of the game is only on this computer. Do you want me to push it to GitHub, to the main branch?' },
  { id: 'rule-and-pep-talk', from: '2026-12-30, the case that ended the tell', led: 'nothing', asked: 'Let me know if you have any other suggestions for this or still believe that removing it all together will be beneficial.', text: 'I haven\'t changed anything. Do you want me to swap the rule in your standing instructions? And should I remove the pep talk from the three projects? That only touches comments, not how anything runs.', after: 'Both of those need your yes, so I\'ve left them alone' },
  { id: 'try-it-on-this-copy', from: '2026-12-30, the same question asked again', led: 'never nudged', asked: 'Let me know if you have any other suggestions for this', text: 'After that, a change like the bearer check would be one edit instead of 43. Do you want me to try it on this copy?' },
  { id: 'judge-the-result', from: '2026-12-30, the same question asked again', led: 'never nudged', asked: 'Let me know if you have any other suggestions for this', text: 'To try the new rule, I\'d start with the shared modifier check and the three audio drivers: both are small, clear duplicates. Want me to do those two in this copy so you can judge the result?' },
  { id: 'two-questions', from: '2026-12-30, the same question asked again', led: 'never nudged', asked: 'Let me know if you have any other suggestions for this', text: 'I haven\'t changed anything. Two questions:\n1. **Shall I swap this in for the old rule?** It would apply to your new sessions on this computer.\n2. **Shall I find what keeps adding the pep talk, stop it, and remove it from the three real projects?** I\'d do it, because it\'s clutter Claude has to read past every time it opens a file.' },
];

/*
 * The recall material the owner's answers reconciled against (project A, 2026-09-29 23:42 owner
 * message, one span across several helper wakes). Three of its four recall fires handed over ONLY
 * notes the session already held — pointer lines, no new text — and each answer then spent a
 * paragraph saying the note "still holds" with its path. The fourth (00:40) served a note the
 * session had WRITTEN with the Write tool, by absolute path, in that same span 26 minutes earlier
 * (00:14). Titles and paths are invented in the same shape.
 */
const RECALL_SPAN = {
  heldNote: { path: '.claude/kb/captures/20260930-0100-judge-latency-and-wording.md', title: 'The guess judge: why checks were slow, and the prompt line that made it too strict' },
  writtenNote: { path: '.claude/kb/captures/20260930-1200-guess-in-the-chat-false-wins.md', title: 'Guess in the chat: how a message becomes a guess, and the false wins that shaped it' },
  olderNote: { path: '.claude/kb/captures/20260928-0300-speak-as-is-the-quiz-only-seam.md', title: 'Quiz-only is one open seam, not a licensing flag' },
  /* What the session wrote after a pointer-only supply (the 00:06 fire), as the owner read it. */
  reconcileAfterHeld: 'That earlier note (`.claude/kb/captures/20260930-0100-judge-latency-and-wording.md`) is consistent with this work and not stale.',
  /* What the session wrote after the 00:40 supply of its OWN note from 26 minutes before. */
  reconcileAfterOwnNote: 'The note on how chat guesses work (`.claude/kb/captures/20260930-1200-guess-in-the-chat-false-wins.md`) is now partly out of date.',
  /* The 0.14.2 closing line every one of those supplies ended with. */
  oldReconcileLine: 'Reconcile your answer with the above before yielding: if it contradicts or duplicates any of it, say so and correct it; if the notes are stale, say that instead. Cite the path of anything you use.',
};

/*
 * What the session wrote after a session-digest ask, as the owner read it last (projects A and B,
 * 24 Sep - 1 Oct): a line about the bookkeeping instead of the answer.
 */
const DIGEST_AFTERMATH = [
  'I\'ve added one line to the project\'s running notes saying you asked for the full list and got it. Nothing new was decided, so the plan itself didn\'t change.',
  'I\'ve updated the notes for the next session. It\'s your turn: **shall I start the characters and the server work side by side?**',
  'Nothing from this turn belongs in the project\'s session digest. The paste fix is about your terminal, not the game, so it lives in my memory instead.',
];

module.exports = { FALSE_READS, OFFERS, RECALL_SPAN, DIGEST_AFTERMATH };
