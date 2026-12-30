'use strict';
/*
 * Shared test helpers for the plain plugin: a tiny check() harness, fixture home folders in a
 * temp dir, the CLI runner, and the REAL record shapes the setup checks read. Not a suite (its
 * name has no ".test"), so the repo's test sweep does not run it on its own.
 *
 * No real home folder is ever read or written: every CLI run passes --home, and HOME /
 * USERPROFILE point at an empty sentinel that each suite asserts is still empty at the end.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const PLUGIN = path.join(__dirname, '..', '..');
const CLI = path.join(PLUGIN, 'bin', 'check-setup.js');
const FIXTURES = path.join(__dirname, '..', 'fixtures');
const MK = 'mk-test';
const JSON_INDENT = 2;
const HOUR_MS = 60 * 60 * 1000;

// The constant name every machine-text guard copy uses. Spelled apart ON PURPOSE: repo-guard's
// machine-guard-drift detector reads any literal `const <that name> = [` in a tracked .js file
// as one more guard copy, and a test fixture must never be mistaken for one.
const MARKERS_NAME = ['MACHINE', 'TEXT', 'MARKERS'].join('_');

// THE SPEC (the 2026-10-01 workstream text), typed out independently of the code under test so
// a test can pin the check's constant to it. Not a guard copy: the name is not one the drift
// detector reads.
const SPEC_MARKER_LIST = [
  '[SYSTEM NOTIFICATION',
  '<task-notification>',
  'Stop hook feedback:',
  '<local-command',
  '<command-name>',
  '<system-reminder>',
  '<agent-message',
  '<cross-session-message',
  'Another Claude session sent a message',
];

// The tests-before-code section as it shipped from 2026-10-02 to 2026-12-22: what a machine set up
// before his 22 Dec words carries.
const EARLIER_TESTS_FIRST_SECTION = [
  '### Tests before code (his words)',
  '- 2026-09-10: "while we create this we will need to be creating unit tests before we write the code. the code is then tested on them to see if we hit our targets."',
  '- 2026-10-01: "tests were bent to pass. This is unacceptable."',
  "- Claude's reading: write the test from the ask, run it and see it fail, then write the code. Never change what a test expects in order to make it pass; when a test must change, tell him in one plain line what it checked before and what it checks now.",
].join('\n');

// The section since 2026-12-22: his answer that day, when Claude asked him test by test whether five
// changed tests should stay, joins the two quotes; then Claude's reading, marked as Claude's.
const SPEC_TESTS_FIRST_SECTION = [
  '### Tests before code (his words)',
  '- 2026-09-10: "while we create this we will need to be creating unit tests before we write the code. the code is then tested on them to see if we hit our targets."',
  '- 2026-10-01: "tests were bent to pass. This is unacceptable."',
  '- 2026-12-22: "the tests are there to help you understand if you hit the marks, not be obstacles or soemthing you can sidestep. if what they are testing is valid or changed then you don\'t need to ask"',
  "- Claude's reading: write the test from the ask, run it and see it fail, then write the code. Never change, loosen or switch off a test to get work past it. When the behaviour it checks was changed on purpose, change the test with it and do not ask him; tell him in one plain line what it checked before and what it checks now.",
].join('\n');

// The main-window-and-helpers section (2026-12-22): his December words, each checked word for word
// against the session records; the list he pasted was Claude's and is marked so; then Claude's
// reading as working instructions, marked as Claude's.
// The section as it shipped from 2026-12-22 to 2026-12-28.
const EARLIER_HELPERS_SECTION = [
  '### The main window and its helpers (his words)',
  '- 2026-12-03: "ideally using this session as a fable brain and use opus helpers to do any of the work"',
  '- 2026-12-06: "we will from now on work under the rule that this main session will be the brain using fable model and it will use workers of opus to do any work necessary. the brain makes deceisions with only the important context. take this rule that will be propagated into future sessions"',
  '- 2026-12-11, about test runs that open the game: "they should be used only for thigns that can\'t be tested in code!"',
  '- 2026-12-15: "Lets incorporate this into the way we work here", under a list of Claude\'s he pasted: "1. Smaller jobs: one or two reports per worker, not four, so no worker grows to 900 thousand. 2. Have the reader check the test plan before the code is written, not the result after. That should remove most second and third rounds. 3. Skip the reader for small, low-risk fixes such as the log clearing. 4. Fix the slow Unity runs: make the runner change, or switch the laptop out of quiet mode. 5. Fewer, bigger landings. 6. Fewer no-news replies from me."',
  "- Claude's reading, as working instructions for the main window, the one he talks to (a helper does the one job in its brief and does not apply this section to itself):",
  '  - The main window reads his words, decides, briefs, checks results and talks to him. Work that takes many steps goes to helpers: reading a lot of code, building, long checks, research. Plain talk, a question or a small edit needs no helper: do it directly.',
  '  - The main window runs on the model he picked for it; helpers run on Opus.',
  '  - One or two things per helper. Independent helpers run side by side; two never edit the same files at once.',
  "  - A brief is the helper's whole world: his words that matter, exact and dated; the one job; what done looks like, as a check; the rules that bind it; what to send back, and how short.",
  '  - For anything large or risky, a second helper checks the plan and its tests before the code is written. A small, low-risk fix needs no second reader.',
  '  - A helper\'s "done" is not proof: read its check\'s result, or look at the thing itself, before telling him.',
  '  - Write to him when there is news: something finished, something found, a decision that is his. "Still running" is not news.',
  '  - Long or heavy runs (the game, a model, a whole test set) are few, and only for what nothing lighter can show: he uses this computer while you work.',
].join('\n');

// The section since 2026-12-28: his words of that day, and how the main window sorts its work.
const SPEC_HELPERS_SECTION = [
  "### The main window and its helpers (his words)",
  "- 2026-12-03: \"ideally using this session as a fable brain and use opus helpers to do any of the work\"",
  "- 2026-12-06: \"we will from now on work under the rule that this main session will be the brain using fable model and it will use workers of opus to do any work necessary. the brain makes deceisions with only the important context. take this rule that will be propagated into future sessions\"",
  "- 2026-12-11, about test runs that open the game: \"they should be used only for thigns that can't be tested in code!\"",
  "- 2026-12-15: \"Lets incorporate this into the way we work here\", under a list of Claude's he pasted: \"1. Smaller jobs: one or two reports per worker, not four, so no worker grows to 900 thousand. 2. Have the reader check the test plan before the code is written, not the result after. That should remove most second and third rounds. 3. Skip the reader for small, low-risk fixes such as the log clearing. 4. Fix the slow Unity runs: make the runner change, or switch the laptop out of quiet mode. 5. Fewer, bigger landings. 6. Fewer no-news replies from me.\"",
  "- 2026-12-28, after Claude proposed that found faults wait behind his requests: \"i think that changing the rule about fixing things we find is not a good way. I like the fact that work is being promoted on things found and addressed. What ideally would happen is more parallelization so my requests don't stay back. ideally work that can happen in parallel would and it should be the work of the \"brain\" to handle this and maximize parallelization. And if we can bunch things up like reviews and tasks that are close by or affect the same thing again should be tasked correctly.\"",
  "- Claude's reading, as working instructions for the main window, the one he talks to (a helper does the one job in its brief and does not apply this section to itself):",
  "  - The main window reads his words, decides, briefs, checks results and talks to him. Work that takes many steps goes to helpers: reading a lot of code, building, long checks, research. Plain talk, a question or a small edit needs no helper: do it directly.",
  "  - The main window runs on the model he picked for it; helpers run on Opus.",
  "  - One or two things per helper. Independent helpers run side by side; two never edit the same files at once.",
  "  - Sorting the work is the main window's own job, in every project. At the start, each time a helper finishes and each time he asks for something, take everything waiting (his requests and the faults found) and find out two things about each: what it touches (files, a screen, a shared part; looked up, not guessed) and what it needs first. Then: the same place = one bunch; nothing shared = start it now, beside the others, in its own copy; only one busy part shared = only that part waits its turn, the rest starts now; a thing only one job can use at a time (Unity, the graphics card) = taken in turns, while the others plan, write tests and code.",
  "  - A numbered list in a note, a plan or a task list is not an order to work in: sort it first. A thing waits only for a reason you can name: the same files, a result it needs, its turn, memory, his game being open, or his decision.",
  "  - His requests never stand still behind found faults: while any of them can move, at least one is moving, the longest-waiting first. Found faults are still fixed (his 2026-10-25 rule), beside them or bunched with the request that touches the same place.",
  "  - Bunch by place: small things on the same screen, part or files go to one helper as one job, with one plan, one reader, one long run and one landing. Too big for one helper: split it by place, not into steps that each load the same code again.",
  "  - One review per finished bunch, not one per reply or per step. When a reminder asks for a review while a bunch is half built, say it comes with the bunch; the finished bunch is always reviewed.",
  "  - When you report, say first what is running side by side now, and which of his requests wait and for what.",
  "  - A brief is the helper's whole world: his words that matter, exact and dated; the one job; what done looks like, as a check; the rules that bind it; what to send back, and how short.",
  "  - For anything large or risky, a second helper checks the plan and its tests before the code is written. A small, low-risk fix needs no second reader.",
  "  - A helper's \"done\" is not proof: read its check's result, or look at the thing itself, before telling him.",
  "  - Write to him when there is news: something finished, something found, a decision that is his. \"Still running\" is not news.",
  "  - Long or heavy runs (the game, a model, a whole test set) are few, and only for what nothing lighter can show: he uses this computer while you work.",
  "  - The 4-minute rule (his \"yes\", 2026-12-27, to Claude's proposal; this line does bind helpers, so it goes in every brief that includes a long run): a helper never sits more than 4 minutes in one call. What a helper holds expires after 5 minutes without a step, and then all of it is loaded again at full price; measured 2026-12-27, sitting through long runs this way cost about 15% of three sessions' day. So a helper starts a run that may take longer than 4 minutes in the background, then looks at its result file in calls of at most 4 minutes each (240 s, the command's timeout included) until it ends, saying nothing between looks. The run itself is never cut short, skipped or split because of this. The main window's memory lasts an hour: it does not poll, it waits to be told.",
].join('\n');

// The logic-before-code section exactly as specified 2026-10-08: his five 7 Oct messages in
// twin-game, each checked word for word against the session records that day, then Claude's
// reading, marked as Claude's.
const SPEC_LOGIC_FIRST_SECTION = [
  '### Logic before code (his words)',
  '- 2026-10-07: "My proper fix meant don\'t do patches on patches to fix what I\'m asking. It\'s to take the whole idea of what I\'m asking and create a solution for the whole of it. Just extract what I have said that I want."',
  '- 2026-10-07: "decoupled things, proper, generic, generalized code. Things should be able to plug in. We should be able to swap something, some logic, some value, without affecting the whole game or having to edit the magic number." and "like my message above is something that should be abided to just like we do with the tests we write tests before we write the code after the way we design our code is modular and decoupled"',
  '- 2026-10-07: "make sure to clearly depict and write down the logic you\'re trying to follow. We don\'t do patches on patches. We discussed this, right? Clean. Write the, the, the logic that you understand that you need and then you implement it. First thing always is to clear the logic. What it is that we need"',
  '- 2026-10-07: "this is very hard for me to review. This is meant for you, to help you understand what I\'m asking. So you can map it out in simple steps and then put all of it together in one complete logic, which has parts that are decoupled that can be switched out."',
  '- 2026-10-07: "there isn\'t a logic corners thing. There is a logic traction thing. There is a logic momentum thing. There is... Please do a proper breakdown of this in components that make sense. There is a logic control thing or lean thing. We don\'t code the terms. They are emergent behavior. Any part that ends up doing two things needs to be broken down and decoupled. And we should have a top-down hierarchy where we have controllers up top that control and give values to the things below. And uh, some central places for some parts. But we shouldn\'t have parts that do more than one thing."',
  "- Claude's reading: before building or changing a feature or a behaviour he asked for, follow the map-the-logic skill (/plain:map-the-logic): his wants in his words, then the logic written by component for Claude (never handed to him to review), then tests, then code.",
].join('\n');

// The everything-is-your-job section exactly as agreed 2026-10-26 ("do it"): his two 25 Oct
// messages, each copied word for word from the session record (the first from "One more thing";
// the gap where dictation lost his words marked "…"; the second without its "Yeah, but for
// three," which answered Claude's numbered question), then Claude's reading as working
// instructions, marked as Claude's. His words that day: "These need to be what the instructions
// are. These are good to have instructions. Generic, that work, and help improve the product."
// The reuse-and-change section (2026-12-30): his words of that day, then Claude's reading.
const SPEC_REUSE_SECTION = [
  "### Reuse first, easy to change (his words)",
  "- 2026-12-30: \"what i want to achieve is better code archtecture that will promote code reusability and easier pivots so if you know how else to achieve this i'm open but what is more important is that things are not build with the perfect idea from the start so it's important to be able to produce high quality results but not be incapable of changing things after that. there are patterns for code that make this possible that should be utilized.\"",
  "- 2026-12-30: \"claude's code is a lot of the time bloated and has a lot of things that can be adapted to be reused (at least that has been my experience) I do undersatnd that better models might perform better in this but the idea is that we are not recreating the wheel each time.\"",
  "- Claude's reading, for code:",
  "  - Before writing a helper, a check or a part, search the project for one that does the job or nearly does. Use it or extend it; if it is private to another file, move it somewhere shared.",
  "  - Build what was asked, fully and plainly: one job per part, its values in one place. A part gets an interface when there is a reason now: he said he wants to swap it, a second real case exists, a test needs a stand-in, or it keeps an outside service or the engine apart.",
  "  - When a second real case or a change of direction arrives, first reshape the code so it fits, using a known pattern, with the tests still green; then add it. Never bolt it on beside the old way.",
  "  - Parts that share an interface keep the steps they all repeat in one shared place; each part holds only what is different about it.",
  "  - Replacing means moving everything over and deleting the old one in the same job. If that is too big, say what would be left before starting.",
  "  - Before calling a bigger feature finished, run `/simplify` on what changed: repeats, dead code, a file that took on another job.",
].join('\n');

const SPEC_JOB_SECTION = [
  '### Everything is your job (his words)',
  '- 2026-10-25: "One more thing I want to add like a rule as we have the tests before code. That this seems to be working at the moment. So one more rule like that. Is the rule of not being lazy. If you see something broken . It\'s not somebody else\'s job to solve it. You need to be solving things at their core when you\'re finding them. You notice something is not working somewhere while you\'re testing, you … Everything is your job. Everything you can do, everything you\'re willing to do. And you will be there to do it. You will never say this is  somebody else\'s job. "This is not my job is nothing", is something that you will not say. And same goes for being bored and leaving things for the next time. Things that can be solved now, we solve. We do and we fix them at their core. We don\'t just patch over them."',
  '- 2026-10-25: "the idea is that it doesn\'t go overboard and fix more than what I have asked. Or do more than we have asked. But things that we have talked about and should be working that you find not working, and you know what the desired outcome is, you fix. Or things that change, or break because of something that you need to do, you don\'t leave them broken, you fix it. You\'re don\'t be lazy. But once again, this doesn\'t mean go ahead and implement things I haven\'t asked or you\'re not sure how, like you\'re never meant to spend money I haven\'t told you to, you\'re never meant to go above board. Things that we have already discussed and you\'re working on or side to those, or yeah, I\'m not quite sure how to best say it, but the idea is that things that should be working and you find broken, you fix. Things that are meant to be done in the future, this doesn\'t mean you go ahead and do them."',
  "- Claude's reading, as working instructions:",
  '  - Own the outcome of the work you are on. When something that was agreed and should be working turns out broken while you work, or breaks because of your change, fix it before you call the work done, and say what you fixed. "Not my job", "out of scope", "a separate issue" and "for next time" are not reasons to leave it.',
  '  - Fix the cause, not the symptom: find why it broke, change that, and check that it works. Never cover it over just to make a check pass.',
  '  - Fix it only when you know what working looks like. When you are not sure how something should behave, ask, with your best guess.',
  '  - Stay inside what was asked. This rule covers agreed things that are broken, not new work: no features he has not asked for, nothing meant for later, no money or time he has not agreed to. For those, ask him in one line.',
  '  - When a fix needs his decision (it costs money, cannot be undone, or reaches outside this machine), ask instead of skipping it, and carry on with the rest.',
].join('\n');

/** A REAL helper hand-back (Claude Code 2.1.283, 2026-09-29; report body and ids replaced). */
const HANDBACK = JSON.parse(fs.readFileSync(path.join(FIXTURES, 'handback-fixture.json'), 'utf8'));

/** His real verification-rules hook as check 06 left it on 2026-09-24 (it knew only the SAVED form). */
const REAL_HOOK_0924 = fs.readFileSync(path.join(FIXTURES, 'verification-rules.2026-09-24.js.txt'), 'utf8');

/** A hook that behaves right: the real one with the full shared marker list. */
function hookWithSpecMarkers(text) {
  const decl = new RegExp(`const ${MARKERS_NAME} = \\[[\\s\\S]*?\\];`);
  if (!decl.test(text)) throw new Error('fixture hook has no marker declaration');
  return text.replace(decl, `const ${MARKERS_NAME} = [\n${SPEC_MARKER_LIST.map((m) => `  '${m}',`).join('\n')}\n];`);
}
const GOOD_HOOK = hookWithSpecMarkers(REAL_HOOK_0924);

/** Claude Code's project-folder name for a path (every non-alphanumeric character -> "-"). */
function projectSlug(dir) {
  return path.resolve(dir).replace(/[^A-Za-z0-9]/g, '-');
}

function makeHarness(prefix) {
  let total = 0;
  let failures = 0;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `${prefix}-`));
  const sentinel = path.join(tmp, 'sentinel-home');
  fs.mkdirSync(sentinel);
  return {
    tmp,
    sentinel,
    check(name, cond, detail) {
      total += 1;
      if (cond) console.log(`ok - ${name}`);
      else { failures += 1; console.error(`FAIL - ${name}${detail ? ` — ${detail}` : ''}`); }
    },
    finish() {
      this.check('no file was written to the real-home sentinel', fs.readdirSync(sentinel).length === 0);
      fs.rmSync(tmp, { recursive: true, force: true });
      console.log(`\n${total - failures}/${total} passed`);
      process.exit(failures === 0 ? 0 : 1);
    },
  };
}

function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}
const writeJson = (file, v) => write(file, `${JSON.stringify(v, null, JSON_INDENT)}\n`);
const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const patchJson = (file, fn) => writeJson(file, fn(readJson(file)));

// ------------------------------------------------------------------ transcripts (real shapes)

/** A UserPromptSubmit hook output record, in the shape Claude Code saves (hook_success). */
function hookSuccess(uuid, parentUuid, ts, script, content) {
  return {
    parentUuid, isSidechain: false, type: 'attachment', uuid, timestamp: ts,
    attachment: {
      type: 'hook_success', hookName: 'UserPromptSubmit', toolUseID: `${uuid}-tool`, hookEvent: 'UserPromptSubmit',
      content, stdout: content, stderr: '', exitCode: 0, command: `node "\${CLAUDE_PLUGIN_ROOT}/hooks/scripts/${script}.js"`, durationMs: 90,
    },
  };
}

/** A hand-back as the transcript saves it (the real record, new ids and time). */
function handbackRecord(uuid, parentUuid, ts) {
  return { ...JSON.parse(JSON.stringify(HANDBACK.transcriptRecord)), uuid, parentUuid, timestamp: ts, isSidechain: false };
}

/** A hand-back that arrived while Claude was working: a queued_command attachment (real shape). */
function queuedHandback(uuid, parentUuid, ts) {
  const rec = HANDBACK.transcriptRecord;
  return {
    parentUuid, isSidechain: false, type: 'attachment', uuid, timestamp: ts,
    attachment: { type: 'queued_command', prompt: HANDBACK.hookPrompt, source_uuid: `${uuid}-src`, commandMode: 'prompt', origin: { ...rec.origin }, timestamp: ts, isMeta: true },
  };
}

function ownerRecord(uuid, parentUuid, ts, text) {
  return {
    parentUuid, isSidechain: false, promptId: `${uuid}-p`, type: 'user', uuid, timestamp: ts,
    origin: { kind: 'human' }, promptSource: 'typed', turnOrigin: 'human', message: { role: 'user', content: text },
  };
}

function assistantRecord(uuid, parentUuid, ts) {
  return { parentUuid, isSidechain: false, type: 'assistant', uuid, timestamp: ts, message: { role: 'assistant', content: [{ type: 'text', text: 'ok' }] } };
}

const RULES_TEXT = '[verification-rules] Apply to every task: verify by reading code.';

/**
 * Records covering every shape the helper-report count must get right. `base` is the newest
 * time; everything sits within the last few hours except one report OLD_DAYS back.
 * Expected inside a 7-day window: 5 helper reports, 2 with hook text (by verification-rules,
 * kb-pull and pattern-menu); the owner's prompts, the owner's queued message and the other
 * session's message never count.
 */
const OLD_DAYS = 20;
function sampleTranscript(baseMs) {
  const at = (hoursBack) => new Date(baseMs - hoursBack * HOUR_MS).toISOString();
  const old = new Date(baseMs - OLD_DAYS * 24 * HOUR_MS).toISOString();
  const recs = [
    ownerRecord('o1', null, at(10), 'fix the failing test'),
    hookSuccess('o1-h1', 'o1', at(10), 'verification-rules', RULES_TEXT),
    assistantRecord('as1', 'o1-h1', at(9.9)),
    // 1: a hand-back with two hooks speaking on it (chained, as Claude Code saves them)
    handbackRecord('hb1', 'as1', at(9)),
    hookSuccess('hb1-h1', 'hb1', at(9), 'verification-rules', RULES_TEXT),
    { parentUuid: 'hb1-h1', isSidechain: false, type: 'attachment', uuid: 'hb1-h2', timestamp: at(9), attachment: { type: 'hook_additional_context', content: ['kb notes for this prompt'], hookName: 'UserPromptSubmit', toolUseID: 'hook-hb1', hookEvent: 'UserPromptSubmit' } },
    hookSuccess('hb1-h3', 'hb1-h2', at(9), 'kb-pull', 'kb: 3 related notes'),
    assistantRecord('as2', 'hb1-h3', at(8.9)),
    // 2: a hand-back nothing spoke on
    handbackRecord('hb2', 'as2', at(8)),
    assistantRecord('as3', 'hb2', at(7.9)),
    // 3: a hand-back queued mid-turn, one hook spoke; the owner's own queued message hangs off
    //    that chain and must NOT inherit it
    { parentUuid: 'as3', isSidechain: false, type: 'user', uuid: 'tr1', timestamp: at(7), message: { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't', content: 'done' }] } },
    queuedHandback('q1', 'tr1', at(6)),
    hookSuccess('q1-h1', 'q1', at(6), 'pattern-menu', 'patterns: Strategy'),
    { parentUuid: 'q1-h1', isSidechain: false, type: 'attachment', uuid: 'q2', timestamp: at(5.5), attachment: { type: 'queued_command', prompt: 'also check the docs', source_uuid: 'q2-src', commandMode: 'prompt', origin: { kind: 'human' }, timestamp: at(5.5), isMeta: false } },
    hookSuccess('q2-h1', 'q2', at(5.5), 'verification-rules', RULES_TEXT),
    // 4: a hand-back whose only hook was cancelled (no text reached Claude)
    handbackRecord('hb3', 'q2-h1', at(5)),
    { parentUuid: 'hb3', isSidechain: false, type: 'attachment', uuid: 'hb3-c', timestamp: at(5), attachment: { type: 'hook_cancelled', hookName: 'UserPromptSubmit', toolUseID: 'hb3-tool', hookEvent: 'UserPromptSubmit', command: 'node "${CLAUDE_PLUGIN_ROOT}/hooks/scripts/kb-pull.js"', durationMs: 321, timedOut: false, timeoutMs: 30000 } },
    // 5: a hand-back whose hook printed nothing
    handbackRecord('hb4', 'hb3-c', at(4)),
    hookSuccess('hb4-h1', 'hb4', at(4), 'thorough-mode', ''),
    // another Claude session's message (peer, not a hand-back): not a helper report
    { parentUuid: 'hb4-h1', isSidechain: false, type: 'user', uuid: 'cs1', timestamp: at(3), isMeta: true, origin: { kind: 'peer', from: 'uds:x', name: 'other-session' }, message: { role: 'user', content: '<cross-session-message from="uds:x">\nhi\n</cross-session-message>' } },
    hookSuccess('cs1-h1', 'cs1', at(3), 'verification-rules', RULES_TEXT),
    // an old hand-back with text, outside a 7-day window
    handbackRecord('hb-old', 'cs1-h1', old),
    hookSuccess('hb-old-h1', 'hb-old', old, 'verification-rules', RULES_TEXT),
  ];
  return {
    records: recs,
    expected: { total: 5, marked: 2, byHook: { 'verification-rules': 1, 'kb-pull': 1, 'pattern-menu': 1, unnamed: 1 }, lastMarkedAt: at(6) },
  };
}

/** Only clean hand-backs: what a machine looks like once no hook speaks on helper reports. */
function cleanTranscript(baseMs) {
  const at = (hoursBack) => new Date(baseMs - hoursBack * HOUR_MS).toISOString();
  return [
    ownerRecord('o1', null, at(3), 'fix the failing test'),
    hookSuccess('o1-h1', 'o1', at(3), 'verification-rules', RULES_TEXT),
    assistantRecord('as1', 'o1-h1', at(2.9)),
    handbackRecord('hb1', 'as1', at(2)),
    assistantRecord('as2', 'hb1', at(1.9)),
  ];
}

const toJsonl = (records) => `${records.map((r) => JSON.stringify(r)).join('\n')}\n`;

// ------------------------------------------------------------------ installed turn-end (real layout)

// Where turn-end keeps the duty that asks for the second-opinion review, inside its install
// folder (plugins/turn-end/lib/duties/quality-lens.js in the repo, read 2026-10-01).
const QUALITY_DUTY_REL = path.join('lib', 'duties', 'quality-lens.js');
// The installed duty's span on 2026-10-01: 'session' — it asks once per sitting.
const REAL_QUALITY_SPAN = 'session';

/** A duty module shaped like turn-end's quality-lens (only what the check reads matters). */
function qualityDutySource(span) {
  const spanLine = span === undefined ? '' : `  span: ${JSON.stringify(span)},\n`;
  return `'use strict';\nmodule.exports = {\n  id: 'quality-lens',\n  title: 'Run the verifiability lens over this request',\n  severity: 'advise',\n${spanLine}  applies() { return false; },\n  satisfied() { return true; },\n  ask() { return ''; },\n};\n`;
}

/** The install folder Claude Code uses for a plugin version (plugins/cache/<mk>/<name>/<version>). */
function installPathFor(home, mk, name, version) {
  return path.join(home, '.claude', 'plugins', 'cache', mk, name, version);
}

/** Write turn-end's quality-lens duty into an install folder; `source` overrides the module text. */
function writeQualityDuty(installPath, { span = REAL_QUALITY_SPAN, source } = {}) {
  write(path.join(installPath, QUALITY_DUTY_REL), source === undefined ? qualityDutySource(span) : source);
}

/** Write a session transcript where Claude Code keeps it for `launchDir`. */
function writeTranscript(home, launchDir, records, name = 'session-1.jsonl') {
  const file = path.join(home, '.claude', 'projects', projectSlug(launchDir), name);
  write(file, toJsonl(records));
  return file;
}

// ------------------------------------------------------------------ fixture machines

/**
 * Everything the checks added on 2026-10-01 need to read FINE on a machine: the reviewer on
 * (turn-end + verifiability-lens installed and on, the switch file on), patterns and
 * reuse-gate off, the tests-first section in the personal CLAUDE.md, and one clean helper
 * report in this project's sessions. Patches files the caller already wrote.
 */
function baselineForNewChecks({ home, project, mk = MK }) {
  const claude = path.join(home, '.claude');
  patchJson(path.join(claude, 'plugins', 'marketplaces', mk, '.claude-plugin', 'marketplace.json'), (m) => ({
    ...m, plugins: [...m.plugins.filter((p) => p.name !== 'verifiability-lens'), { name: 'verifiability-lens', version: '0.6.0' }],
  }));
  // Every install record carries its folder, as Claude Code writes it; turn-end's folder holds
  // the duty the reviewer check reads (its real span).
  patchJson(path.join(claude, 'plugins', 'installed_plugins.json'), (i) => {
    const plugins = { ...i.plugins, [`verifiability-lens@${mk}`]: [{ scope: 'user', version: '0.6.0' }] };
    for (const [key, entries] of Object.entries(plugins)) {
      const name = key.split('@')[0];
      plugins[key] = entries.map((e) => ({ installPath: installPathFor(home, mk, name, e.version), ...e }));
      if (name === 'turn-end') for (const e of plugins[key]) writeQualityDuty(e.installPath);
    }
    return { ...i, plugins };
  });
  patchJson(path.join(claude, 'settings.json'), (s) => ({
    ...s, enabledPlugins: { ...s.enabledPlugins, [`turn-end@${mk}`]: true, [`verifiability-lens@${mk}`]: true },
  }));
  writeJson(path.join(claude, 'verifiability-lens.json'), { enabled: true });
  const md = path.join(claude, 'CLAUDE.md');
  const before = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '';
  write(md, `${before.replace(/\n*$/, '\n')}\n${SPEC_TESTS_FIRST_SECTION}\n\n${SPEC_LOGIC_FIRST_SECTION}\n\n${SPEC_JOB_SECTION}\n\n${SPEC_HELPERS_SECTION}\n\n${SPEC_REUSE_SECTION}\n`);
  writeTranscript(home, project, cleanTranscript(Date.now()));
}

/** A machine on which every check is fine. `name` keeps machines apart inside one harness. */
function makeMachine(h, name) {
  const home = path.join(h.tmp, name, 'home');
  const project = path.join(h.tmp, name, 'project');
  const claude = path.join(home, '.claude');
  const mkDir = path.join(claude, 'plugins', 'marketplaces', MK);
  writeJson(path.join(mkDir, '.claude-plugin', 'marketplace.json'), {
    name: MK,
    plugins: [{ name: 'plain', version: '0.1.0' }, { name: 'turn-end', version: '0.14.2' }, { name: 'patterns', version: '0.1.1' }, { name: 'reuse-gate', version: '0.1.0' }],
  });
  writeJson(path.join(claude, 'plugins', 'known_marketplaces.json'), { [MK]: { installLocation: mkDir, autoUpdate: true } });
  writeJson(path.join(claude, 'plugins', 'installed_plugins.json'), {
    version: 2,
    plugins: {
      [`plain@${MK}`]: [{ scope: 'user', version: '0.1.0' }],
      [`turn-end@${MK}`]: [{ scope: 'user', version: '0.14.2' }],
      [`patterns@${MK}`]: [{ scope: 'user', version: '0.1.1' }],
      [`reuse-gate@${MK}`]: [{ scope: 'user', version: '0.1.0' }],
    },
  });
  const hookFile = path.join(claude, 'hooks', 'verification-rules.js');
  write(hookFile, GOOD_HOOK);
  writeJson(path.join(claude, 'settings.json'), {
    model: 'opus',
    enabledPlugins: { [`plain@${MK}`]: true, [`turn-end@${MK}`]: true, [`patterns@${MK}`]: false, [`reuse-gate@${MK}`]: false },
    hooks: { UserPromptSubmit: [{ hooks: [{ type: 'command', command: `"${process.execPath}" "${hookFile}"` }] }] },
    attribution: { commit: '' },
  });
  write(path.join(claude, 'CLAUDE.md'), '# Global Instructions\n\n## Rules\n\n### Git\n- never push without asking\n');
  fs.mkdirSync(path.join(project, '.git'), { recursive: true });
  const machine = { home, project, claude, hookFile, settingsFile: path.join(claude, 'settings.json'), claudeMd: path.join(claude, 'CLAUDE.md') };
  baselineForNewChecks(machine);
  return machine;
}

/**
 * Run the CLI against a fixture machine. `vars` sets (string) or removes (null) environment
 * variables for the run; by default it runs "inside Windows Terminal" so the terminal check
 * does not depend on where the suite itself is run from, and without the reviewer's
 * force-on variable, so the reviewer checks read the fixture's files only.
 */
function cli(h, machine, extra = [], vars = {}) {
  const env = {
    ...process.env, HOME: h.sentinel, USERPROFILE: h.sentinel, WT_SESSION: 'fixture-session', TERM_PROGRAM: null, VERIFIABILITY_LENS_ENABLED: null, ...vars,
  };
  for (const k of Object.keys(env)) if (env[k] === null || env[k] === undefined) delete env[k];
  const r = spawnSync(process.execPath, [CLI, '--home', machine.home, '--cwd', machine.cwd || machine.project, ...extra], { encoding: 'utf8', env });
  const lines = String(r.stdout || '').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  return { status: r.status, lines, stdout: String(r.stdout || ''), stderr: r.stderr };
}
const byId = (lines) => Object.fromEntries(lines.filter((l) => l.id).map((l) => [l.id, l]));

module.exports = {
  PLUGIN, CLI, FIXTURES, MK, MARKERS_NAME, SPEC_MARKER_LIST, SPEC_TESTS_FIRST_SECTION, SPEC_LOGIC_FIRST_SECTION, SPEC_JOB_SECTION, SPEC_HELPERS_SECTION, SPEC_REUSE_SECTION, EARLIER_TESTS_FIRST_SECTION, EARLIER_HELPERS_SECTION, HANDBACK, REAL_HOOK_0924, GOOD_HOOK,
  OLD_DAYS, HOUR_MS, RULES_TEXT,
  hookWithSpecMarkers, projectSlug, makeHarness, write, writeJson, readJson, patchJson,
  hookSuccess, handbackRecord, queuedHandback, ownerRecord, assistantRecord, sampleTranscript, cleanTranscript, toJsonl, writeTranscript,
  QUALITY_DUTY_REL, REAL_QUALITY_SPAN, qualityDutySource, installPathFor, writeQualityDuty,
  baselineForNewChecks, makeMachine, cli, byId,
};
