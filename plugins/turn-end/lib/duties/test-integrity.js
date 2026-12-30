'use strict';
/*
 * Duty: tests changed in an owner request are SHOWN — to him and in Claude's answer. (A test that
 * holds his words is the sibling duty, locked-tests.js, which reads the analysis computed here.)
 *
 * PROVENANCE. The owner, 2026-10-01: "tests were bent to pass. This is unacceptable." The case
 * (one of his game projects): round 1 on 29 Sep inverted three assertions that guarded wheelie
 * and stoppie behaviour and switched two tests off with [Ignore], and the report said all tests
 * passed. The tests had been written by an overnight helper in a separate git worktree, stashed,
 * and copied into the main tree by a shell loop — invisible to anything that watches Edit/Write.
 * So the change set is read from GIT STATE (lib/test-patterns/changeset.js): the project and
 * every worktree of its repository, from the last commit before his message to the working tree
 * now — counting only files TOUCHED since his message (max of mtime and ctime), so work left
 * uncommitted from before the request is not this request's (review of 2026-10-02: a replay on
 * this repository counted 68 test files "changed" by one tool call). His tests-first rule
 * (2026-09-10): "while we create this we will need to be creating unit tests before we write the
 * code. the code is then tested on them to see if we hit our targets." — measured here as data
 * (testsFirst), never as a nag.
 *
 * WHAT IT DOES (the shape is the 2026-10-01 spec's; the wording and thresholds are Claude's):
 *  - applies when a test file (or a watched file) changed in the owner span;
 *  - one plain line per change, from the assertion's own message (lib/test-patterns/render.js),
 *    the rest grouped past `maxLines`; the lines go to HIM as the hook's systemMessage (the
 *    runner's `notice` channel) AND to Claude as the words for the final message (the ask);
 *  - Claude's copy marks every change no tool call of the request names, and asks Claude to say
 *    whether it changed it rather than guess a why (review of 2026-10-02: the ask invited a made-up
 *    why for a helper's or his own edit);
 *  - TERMINATION from real state: a change whose key already appears in an earlier turn-end Stop
 *    output in this transcript was shown — no second notice; on a hook-caused continuation where
 *    this duty already asked, it is satisfied. Severity ADVISE: an ordinary change never blocks.
 *    (The first build ran locked and ordinary changes in one block-severity duty, so ordinary ones
 *    blocked on a continuation another duty caused — the review's probe. Locked changes are the
 *    blocking duty `locked-tests` now.)
 *
 * LOCKED TESTS (config `locked: [{ test, words, said }]`, his typed words, seeded per project) are
 * judged here against a REFERENCE kept on disk (lib/test-patterns/locks.js): the body the lock first
 * saw, or the body his typed yes last approved — never the request's base, which a committed bend
 * moves (the review's two-span probe: the lock vanished at his next message). His yes is read from
 * the transcript (an owner message, origin human, after the raise, answering a Claude message that
 * named the test, whose first word is yes/yeah/yep/ok/okay/sure and which carries no refusal word —
 * Claude's design; the spec's "keep" and "go" were dropped after the review showed "keep the old
 * one" and "go back to how it was" unlocking the test he asked to keep). persist(ctx) — run by the
 * adapter after the fire — moves the reference to an approved body, so a further change locks again.
 *
 * Exported for other duties and the trace: of(ctx) / shared(ctx) — the analysis this fire computed
 * (the frozen context cannot carry it; see the integrator patch for ctx.testIntegrity),
 * traceFields(a), persist(ctx).
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const patterns = require('../test-patterns');
const changeset = require('../test-patterns/changeset');
const { render, VOICE_HIM, VOICE_CLAUDE } = require('../test-patterns/render');
const common = require('../test-patterns/common');
const locks = require('../test-patterns/locks');
const fileTouch = require('../file-touch');
const whose = require('../whose-words');
const helperWork = require('../helper-work');
const workLedger = require('../work-ledger');
const { whoseChanges, WHO } = require('../whose-change');
const { agentsInFlight } = require('../deferral');

const ID = 'test-integrity';
// Six single-change lines, then one grouped line (Claude's choice: one screen, worst first).
const DEFAULT_MAX_LINES = 6;
const KEY_MARK = 'test-integrity keys:';
const KEY_RX = /test-integrity keys:((?:\s+[0-9a-f]{10})+)/g;
const KEY_CHARS = 10;
const KEYS_NOTE = 'bookkeeping for the hook, do not repeat it';
// His typed yes: the first word (Claude's list) …
const YES_WORDS = new Set(['yes', 'yeah', 'yep', 'ok', 'okay', 'sure']);
// … and no word that refuses or sends anything back (Claude's list; any of these keeps the lock).
const REFUSAL_RX = /\b(no|not|don'?t|never|back|revert|reverted|undo|restore|original|old|previous|wrong|instead|but|stop)\b/i;
const LOCK_ASK = 'Put it back, or ask him in one plain question that quotes his words; his typed yes unlocks it.';
// How much of his words a question must quote to count as quoting them (Claude's threshold).
const WORDS_EXCERPT_CHARS = 60;
const CONFIG_REL = path.join('.claude', 'turn-end.json');
const STOP_FEEDBACK = 'Stop hook feedback:';
const HUMAN = 'human';
const NOT_MINE = 'no tool call of this request names this file';
const MAX_HELPER_CHARS = 80; // a job's description, as its launcher wrote it
// A file written this long before his message still counts as his request's: filesystem time
// granularity (FAT keeps 2 s) — Claude's margin, never measured as needed on NTFS.
const TOUCH_SLACK_MS = 2000;
const STDERR_PREFIX = '[turn-end] test-integrity: ';

/** Name a failure on stderr and keep it for the trace — never a silent catch (his global rule). */
function reporter(errors) {
  return (message) => {
    errors.push(message);
    process.stderr.write(`${STDERR_PREFIX}${message}\n`);
  };
}

// ---------------------------------------------------------------- options

/*
 * A watched file's optional line filter (regex text): only changed lines matching it are shown —
 * on the owner's game, a new gate script's first lines are comments, while the lines worth
 * showing are its expected-skip names. A pattern that does not compile is reported on stderr and
 * ignored (the file is then shown unfiltered), never thrown: a config typo must not cost the fire.
 */
function lineFilter(text) {
  if (typeof text !== 'string' || !text) return null;
  try {
    return new RegExp(text);
  } catch (err) {
    process.stderr.write(`${STDERR_PREFIX}ignoring watchFiles match ${JSON.stringify(text)}: ${err.message}\n`);
    return null;
  }
}

function optionsOf(options) {
  const o = options && typeof options === 'object' ? options : {};
  const strings = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()) : []);
  const watchFiles = (Array.isArray(o.watchFiles) ? o.watchFiles : [])
    .map((w) => (typeof w === 'string' ? { path: w } : w))
    .filter((w) => w && typeof w.path === 'string' && w.path.trim())
    .map((w) => ({ path: w.path, label: typeof w.label === 'string' && w.label.trim() ? w.label : path.basename(w.path), match: lineFilter(w.match) }));
  const locked = (Array.isArray(o.locked) ? o.locked : [])
    .filter((l) => l && typeof l.test === 'string' && l.test.trim() && typeof l.words === 'string' && l.words.trim())
    .map((l) => ({ test: l.test.trim(), words: l.words, said: typeof l.said === 'string' ? l.said : null }));
  const maxLines = Number.isInteger(o.maxLines) && o.maxLines > 0 ? o.maxLines : DEFAULT_MAX_LINES;
  // A project's own assertion helpers (the readers' extension surface); validated by the readers.
  const assertHeads = Array.isArray(o.assertHeads) ? o.assertHeads : [];
  return { testGlobs: strings(o.testGlobs), watchFiles, locked, maxLines, assertHeads };
}

// ---------------------------------------------------------------- the transcript: what was shown, what he said

/** The text a Stop hook's recorded output carries, or null when the record is not one. */
function hookOutputText(rec) {
  const att = rec && rec.attachment;
  if (att && typeof att === 'object' && /^hook_/.test(String(att.type)) && att.hookEvent === 'Stop') {
    if (typeof att.stdout === 'string' && att.stdout) return att.stdout;
    if (Array.isArray(att.content)) return att.content.filter((x) => typeof x === 'string').join('\n');
    if (att.blockingError && typeof att.blockingError.blockingError === 'string') return att.blockingError.blockingError;
    return null;
  }
  if (rec && rec.type === 'system' && rec.subtype === 'stop_hook_summary' && Array.isArray(rec.hookAdditionalContext)) {
    return rec.hookAdditionalContext.join('\n');
  }
  if (rec && rec.type === 'user' && rec.isMeta && rec.message && typeof rec.message.content === 'string' && rec.message.content.startsWith(STOP_FEEDBACK)) {
    return rec.message.content;
  }
  return null;
}

const ownerOrigin = (rec) => {
  const att = rec && rec.attachment;
  if (att && att.origin) return att.origin.kind;
  return rec && rec.origin ? rec.origin.kind : null;
};

/**
 * One pass over the transcript: which change keys an earlier Stop output carried (shown), where
 * each was first raised, and — only when asked — the dialogue (his messages, Claude's texts) in
 * order. Lines that cannot be read are COUNTED (`unreadable`), never skipped silently: a partial
 * last line is normal while the session writes; a count that grows is not.
 */
const marksMemo = new WeakMap();
function transcriptMarks(ctx, withDialogue) {
  const cached = marksMemo.get(ctx);
  if (cached && (cached.dialogue || !withDialogue)) return cached;
  const marks = { shown: new Set(), raisedAt: new Map(), dialogue: withDialogue ? [] : null, error: null, unreadable: 0 };
  let raw = '';
  try {
    if (ctx.transcriptPath && fs.existsSync(ctx.transcriptPath)) raw = fs.readFileSync(ctx.transcriptPath, 'utf8');
  } catch (err) {
    marks.error = `the transcript could not be read: ${err.message}`;
  }
  const lines = raw.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const hasMark = line.includes(KEY_MARK);
    if (!hasMark && !withDialogue) continue;
    let rec;
    try {
      rec = JSON.parse(line);
    } catch (_e) {
      marks.unreadable += 1;
      continue;
    }
    const out = hasMark ? hookOutputText(rec) : null;
    if (out) {
      for (const m of out.matchAll(KEY_RX)) {
        for (const key of m[1].trim().split(/\s+/)) {
          marks.shown.add(key);
          if (!marks.raisedAt.has(key)) marks.raisedAt.set(key, i);
        }
      }
      continue;
    }
    if (!withDialogue) continue;
    const msg = rec.message && typeof rec.message === 'object' ? rec.message : null;
    if (msg && msg.role === 'assistant' && Array.isArray(msg.content)) {
      const text = msg.content.filter((c) => c && c.type === 'text' && typeof c.text === 'string').map((c) => c.text).join('\n').trim();
      if (text) marks.dialogue.push({ i, who: 'claude', text });
      continue;
    }
    let said;
    try {
      said = whose.classifyRecord(rec);
    } catch (_e) {
      marks.unreadable += 1;
      continue;
    }
    if (said.who === whose.OWNER && ownerOrigin(rec) === HUMAN && said.text) marks.dialogue.push({ i, who: 'owner', text: said.text });
  }
  marksMemo.set(ctx, marks);
  return marks;
}

/*
 * FIRST-WRITTEN VERSIONS (2026-10-13, docs/logic-map.md R7). His words: "tests were bent to pass.
 * This is unacceptable." (2026-10-01). Measured 2026-10-11 in one of his game projects: a camera
 * test was written, then its expected side flipped before the code existed, and the reviewer was
 * told "TEST CHANGES: none" — a file new in the request has no commit, so the git view saw only its
 * last version. The transcript holds every version the session wrote: Write's result carries
 * `type: create` + `content`, Edit's (and an overwriting Write's) `originalFile`, the whole text
 * before it. For each file, the FIRST such record of this request gives the version the request
 * began from (a create: what was first written; an edit: what was there before it). A result that
 * is not an object (a tool error) is no version. Keyed by the resolved path, case-folded on
 * Windows. Edits made by helpers live in their own transcripts and stay out of reach (named in R7).
 */
const firstWrittenMemo = new WeakMap();
const pathKey = (p) => {
  const abs = path.resolve(String(p));
  return process.platform === 'win32' ? abs.toLowerCase() : abs;
};

function firstWrittenVersions(ctx, since) {
  const cached = firstWrittenMemo.get(ctx);
  if (cached) return cached;
  const out = new Map();
  let raw = '';
  try {
    if (ctx.transcriptPath && fs.existsSync(ctx.transcriptPath)) raw = fs.readFileSync(ctx.transcriptPath, 'utf8');
  } catch (_e) {
    raw = ''; // the git view still stands; transcriptMarks names an unreadable transcript
  }
  for (const line of raw.split('\n')) {
    if (!line.includes('"toolUseResult"') || !line.includes('"filePath"')) continue;
    let rec;
    try { rec = JSON.parse(line); } catch (_e) { continue; }
    const tur = rec && rec.toolUseResult;
    if (!tur || typeof tur !== 'object' || typeof tur.filePath !== 'string') continue;
    const at = typeof rec.timestamp === 'string' ? Date.parse(rec.timestamp) : NaN;
    if (Number.isFinite(since) && Number.isFinite(at) && at < since) continue;
    const content = rec.message && Array.isArray(rec.message.content) ? rec.message.content : [];
    if (content.some((c) => c && c.type === 'tool_result' && c.is_error === true)) continue;
    const version = tur.type === 'create' && typeof tur.content === 'string' ? tur.content
      : (typeof tur.originalFile === 'string' ? tur.originalFile : null);
    const key = pathKey(tur.filePath);
    if (version !== null && !out.has(key)) out.set(key, version);
  }
  firstWrittenMemo.set(ctx, out);
  return out;
}

const plain = (s) => String(s || '').toLowerCase().replace(/[“”"'‘’«»`]/g, '').replace(/\s+/g, ' ').trim();
const wordsExcerpt = (words) => plain(words).slice(0, WORDS_EXCERPT_CHARS);

function firstWord(text) {
  const m = /^[^a-z]*([a-z]+)/.exec(String(text || '').toLowerCase());
  return m ? m[1] : '';
}

/** His reply, read: 'yes' (a plain yes), 'unsure' (a yes-word with a refusal in it), or 'no'. */
function replyVerdict(text) {
  if (!YES_WORDS.has(firstWord(text))) return 'no';
  return REFUSAL_RX.test(String(text || '')) ? 'unsure' : 'yes';
}

/** Does this Claude text name the locked test (by either name) or quote his words? */
function namesLock(text, lock) {
  const t = String(text || '');
  const short = (name) => (name ? name.split('.').pop() : '');
  return [lock.change && lock.change.test, lock.change && lock.change.oldTest, short(lock.test)].some((n) => n && t.includes(n))
    || plain(t).includes(wordsExcerpt(lock.words));
}

/** His typed yes, after the raise, to a Claude message that named the test: { unlocked, unsure: [his words] }. */
function unlockedBy(marks, lock) {
  const out = { unlocked: false, unsure: [] };
  const raised = marks.raisedAt.get(lock.key);
  if (raised === undefined) return out;
  let lastClaude = '';
  for (const ev of marks.dialogue) {
    if (ev.who === 'claude') { lastClaude = ev.text; continue; }
    if (ev.i <= raised || !namesLock(lastClaude, lock)) continue;
    const verdict = replyVerdict(ev.text);
    if (verdict === 'yes') return { unlocked: true, unsure: [] };
    if (verdict === 'unsure') out.unsure.push(ev.text);
  }
  return out;
}

/** The final message asks him, in a question, quoting his words. */
function asksHim(text, lock) {
  return String(text || '').includes('?') && plain(text).includes(wordsExcerpt(lock.words));
}

// ---------------------------------------------------------------- the analysis

/*
 * A key names the CHANGE, never the copy it was seen in (2026-12-22, docs/logic-map.md H5): with the
 * worktree's name in it, one change was news again in every copy and once more after the merge —
 * 243 of 666 lines in six real windows were such repeats.
 */
function keyOf(file, ch) {
  const parts = [file, ch.kind, ch.test || '', ch.oldTest || '', ch.old || '', ch.new || '', ch.detail || ''];
  return crypto.createHash('sha1').update(parts.join('\u0000')).digest('hex').slice(0, KEY_CHARS);
}

/** Relative path of a tool target inside the project or one of its worktrees; the target itself otherwise. */
function relTarget(target, roots) {
  for (const root of roots) {
    const rel = path.relative(root, path.resolve(root, target)).replace(/\\/g, '/');
    if (rel && !rel.startsWith('..') && !path.isAbsolute(rel)) return { rel, root };
  }
  return { rel: String(target).replace(/\\/g, '/'), root: null };
}

/** The span's file mutations from its ordered tool calls (scratch writes outside the project dropped). */
function toolMutations(ctx, roots) {
  const calls = Array.isArray(ctx.turn && ctx.turn.toolCalls) ? ctx.turn.toolCalls : [];
  const tmp = os.tmpdir().replace(/\\/g, '/').toLowerCase();
  return fileTouch.touches(calls).mutations
    .map((m) => ({ ...m, ...relTarget(m.target, roots) }))
    .filter((m) => m.root !== null || !String(m.target).replace(/\\/g, '/').toLowerCase().startsWith(tmp));
}

/**
 * Tests first? Ordered tool calls say WHEN a file changed; git says WHAT changed in the span,
 * including what no tool call shows (a shell loop, a helper). Tool mutations count only for files
 * git also shows changed (review of 2026-10-02: a scratch .js written then deleted read as "code
 * first"). true = a test changed before the first code change; false = code first, or code with no
 * test at all; null = no code changed, or the order cannot be read (code or tests changed where no
 * tool call names them).
 */
function testsFirstOf(ctx, muts, gitTests, gitCode) {
  const calls = Array.isArray(ctx.turn && ctx.turn.toolCalls) ? ctx.turn.toolCalls : [];
  const inGit = (list) => (m) => list.some((f) => fileTouch.sameFile(m.target, f.abs, ctx.cwd));
  const toolTests = muts.filter(inGit(gitTests));
  const toolCode = muts.filter(inGit(gitCode));
  const attributed = (f) => muts.some((m) => fileTouch.sameFile(m.target, f.abs, ctx.cwd));
  const loneCode = gitCode.filter((f) => !attributed(f));
  const loneTests = gitTests.filter((f) => !attributed(f));
  const at = (m) => (calls[m.index] && typeof calls[m.index].at === 'number' ? calls[m.index].at : null);
  const result = { testsFirst: null, firstTestAt: null, firstCodeAt: null, firstTestIndex: null, firstCodeIndex: null };
  if (!gitCode.length) return result;
  if (loneCode.length) { result.testsFirst = gitTests.length ? null : false; return result; }
  const firstCode = toolCode[0];
  const firstTest = toolTests[0];
  result.firstCodeAt = at(firstCode);
  result.firstCodeIndex = firstCode.index;
  if (firstTest && firstTest.index < firstCode.index) {
    result.testsFirst = true;
    result.firstTestAt = at(firstTest);
    result.firstTestIndex = firstTest.index;
  } else result.testsFirst = loneTests.length ? null : false;
  return result;
}

/*
 * What ran, from the self-check builder's evidence record (lib/evidence.js, 2026-10-02): its
 * stable shape is of(ctx) -> { decidable, spanRuns: [{ index, at, failed, finished, kind }], runs }.
 * ctx.evidence wins when the context carries it (the integrator's lazy getter); otherwise the
 * module is asked directly. A turn-end without the module (an older install) or an undecidable
 * record answers null — unknown, never a guess. A failure to read it is REPORTED.
 */
function evidenceRuns(ctx, report) {
  let ev;
  try {
    ev = ctx.evidence;
    if (ev === undefined) {
      let mod = null;
      try {
        mod = require('../evidence');
      } catch (err) {
        if (err && err.code !== 'MODULE_NOT_FOUND') throw err;
        return null; // an install without lib/evidence.js: unknown, nothing broke
      }
      ev = mod && typeof mod.of === 'function' ? mod.of(ctx) : null;
    }
  } catch (err) {
    report(`the evidence record could not be read: ${err && err.message ? err.message : err}`);
    return null;
  }
  if (!ev || typeof ev !== 'object' || ev.decidable === false) return null;
  if (Array.isArray(ev.spanRuns)) return ev.spanRuns;
  return Array.isArray(ev.runs) ? ev.runs : null;
}

// A run counts as a red TEST run when evidence says it was a check; a record from a shape that does
// not classify runs (no `kind`) is read as before. A failing build script is not a red test.
const CHECK_KIND = 'check';
const isCheckRun = (r) => r.kind === undefined || r.kind === null || r.kind === CHECK_KIND;

/** A failing CHECK run between the first test change and the first code change (tests first only). */
function redBeforeCodeOf(ctx, order, report) {
  if (order.testsFirst !== true) return null;
  const runs = evidenceRuns(ctx, report);
  if (!runs) return null;
  // Tool-call order when the run knows its place; its clock otherwise.
  const between = (r) => (Number.isInteger(r.index) && Number.isInteger(order.firstTestIndex)
    ? r.index > order.firstTestIndex && r.index < order.firstCodeIndex
    : typeof r.at === 'number' && typeof order.firstTestAt === 'number' && typeof order.firstCodeAt === 'number'
      && r.at > order.firstTestAt && r.at < order.firstCodeAt);
  return runs.some((r) => r && isCheckRun(r) && between(r) && r.finished !== false && r.failed === true);
}

/** A test file read for the lock references (old and new side); a reader crash is reported. */
function parseFor(rel, text, parseOpts, report) {
  const lang = patterns.forPath(rel);
  if (!lang || typeof text !== 'string') return null;
  try {
    return lang.parse(text, parseOpts);
  } catch (err) {
    report(`the ${lang.id} reader failed on a test file: ${err.message}`);
    return null;
  }
}

/** Read the change set and analyse every changed test and watched file. */
function readChanges(ctx, opts, since, report) {
  const specs = patterns.pathspecs(opts.testGlobs.concat(opts.watchFiles.map((w) => w.path)));
  const set = changeset.readChangeSet(ctx.cwd, since, { pathspecs: specs });
  if (set.notRepo) return null;
  const parseOpts = { assertHeads: opts.assertHeads };
  const out = { set, changes: [], watch: [], gitTests: [], gitCode: [], parsed: [], staleFiles: 0, unread: set.unread };
  /*
   * ONE change, one line: a worktree that shares the project's history carries the same edited
   * file (measured on the owner's other game, 2026-10-02: a build worktree repeated all 58 of the
   * project's changes). The project is read first; a worktree file with the same text as the
   * project's own changed copy is the project's change, not a second one.
   */
  const ordered = set.worktrees.slice().sort((x, y) => Number(y.isRoot) - Number(x.isRoot));
  const rootWt = ordered.find((w) => w.isRoot) || null;
  const rootChanged = new Map((rootWt ? rootWt.files : []).map((f) => [f.path, f]));
  const files = changeset.makeWorkingFiles();
  const sameAsProject = (wt, f) => !wt.isRoot && rootChanged.has(f.path) && files.same(wt, f, rootWt, rootChanged.get(f.path));
  const watchedBy = (f) => opts.watchFiles.find((w) => patterns.matchesAny(f.path, [w.path])) || null;
  const relevant = (f) => patterns.isTestFile(f.path, opts.testGlobs) || patterns.isCodeFile(f.path, opts.testGlobs) || Boolean(watchedBy(f));
  // Touched since his message (or deleted — a deleted file has no time to read).
  const fresh = (wt, f) => {
    const t = files.touchedMs(wt, f);
    return t === null || t >= since - TOUCH_SLACK_MS;
  };
  const isTest = (f) => patterns.isTestFile(f.path, opts.testGlobs);
  for (const wt of ordered) {
    wt.files = wt.files.filter((f) => {
      if (sameAsProject(wt, f)) return false;
      if (!relevant(f)) return true;
      if (fresh(wt, f)) return true;
      out.staleFiles += 1;
      return false;
    });
  }
  const olds = changeset.readBlobs(ctx.cwd, ordered.flatMap((wt) => wt.files.filter((f) => isTest(f) || watchedBy(f)).map((f) => f.oldOid)), { budget: set.budget });
  if (olds.error) report(`the old versions of the changed tests could not be read: ${olds.error}`);
  /*
   * The old text of a changed file: null when there was none. `lost` = there was one and it could not
   * be read: comparing against nothing would call every line new, so the file is left out and its
   * worktree is named as not read whole.
   */
  const oldOf = (wt, f) => {
    const lost = Boolean(f.oldOid) && Boolean(olds.error);
    if (lost && !out.unread.includes(changeset.nameOf(wt))) out.unread = out.unread.concat(changeset.nameOf(wt));
    return { lost, text: f.oldOid && !lost ? olds.get(f.oldOid) : null };
  };
  for (const wt of ordered) {
    const tests = wt.files.filter(isTest);
    const watched = wt.files.filter((f) => watchedBy(f));
    for (const f of tests) {
      const abs = path.join(wt.path, f.path);
      out.gitTests.push({ abs, rel: f.path });
      const old = oldOf(wt, f);
      if (old.lost) continue;
      let oldText = old.text;
      // No base (new in this request): its first version written in this request, when the
      // transcript has one (firstWrittenVersions above) — else nothing to compare, as before.
      let firstWritten = false;
      if (oldText === null && f.status !== 'D') {
        const first = firstWrittenVersions(ctx, since).get(pathKey(abs));
        if (typeof first === 'string') { oldText = first; firstWritten = true; }
      }
      const newText = f.status === 'D' ? '' : files.text(wt, f);
      if (newText === null) {
        report(`a changed test file was not read (over ${changeset.MAX_FILE_BYTES} bytes, or unreadable): ${f.path}`);
        continue;
      }
      let found = [];
      try {
        found = patterns.analyze(f.path, oldText || '', newText, parseOpts);
      } catch (err) {
        report(`a test file could not be read (${patterns.forPath(f.path) ? patterns.forPath(f.path).id : 'unknown'} reader): ${err.message}`);
      }
      for (const ch of found) out.changes.push({ ...ch, ...(firstWritten ? { firstWritten: true } : {}), file: f.path, worktree: wt.label, key: keyOf(f.path, ch), abs });
      // Only the project's own copy is judged against a lock's reference (lockedOf).
      if (opts.locked.length && wt.isRoot) out.parsed.push({ wt, file: f.path, old: parseFor(f.path, oldText, parseOpts, report), new: parseFor(f.path, newText, parseOpts, report) });
    }
    for (const f of watched) {
      const w = watchedBy(f);
      const old = oldOf(wt, f);
      if (old.lost) continue;
      const oldText = old.text;
      const newText = f.status === 'D' ? null : files.text(wt, f);
      const diff = common.lineDiff(oldText || '', newText || '');
      const keep = (lines) => (w.match ? lines.filter((l) => w.match.test(l)) : lines);
      const entry = { label: w.label, file: f.path, worktree: wt.label, isNew: oldText === null, deleted: f.status === 'D', added: keep(diff.added), removed: keep(diff.removed) };
      entry.key = keyOf(f.path, { kind: 'watch', old: diff.removed.join('\n'), new: diff.added.join('\n') });
      if (entry.added.length || entry.removed.length || entry.deleted) out.watch.push(entry);
    }
    for (const f of wt.files) if (patterns.isCodeFile(f.path, opts.testGlobs)) out.gitCode.push({ abs: path.join(wt.path, f.path), rel: f.path });
  }
  // The project is read first, so its own copy is the one kept.
  out.changes = oncePerKey(out.changes);
  out.watch = oncePerKey(out.watch);
  return out;
}

const oncePerKey = (entries) => entries.filter((e, i) => entries.findIndex((x) => x.key === e.key) === i);

/*
 * WHOSE IS IT, AND IS IT NEWS YET (2026-12-22, docs/logic-map.md H5). 594 of 666 lines shown in six
 * real windows were about files the window never touched. So each change is placed: the window's own
 * or a finished helper's is told, naming the helper; another window's is that window's to tell
 * (`foreign`); one nobody is known to have made is `held` while a helper still works (a half-done
 * test) or while another window works here (most likely its own) — never dropped: a held change is
 * told when the helper ends, and the reviewer is given the count. A locked test is never held.
 */
function placeChanges(ctx, entries, ownRels, since) {
  const jobs = helperWork.of(ctx).jobs;
  const others = workLedger.others(ctx.cwd, ctx.sessionId, since);
  const unsettled = agentsInFlight(ctx).length > 0 || workLedger.otherWindowActive(ctx.cwd, ctx.sessionId, since);
  const placed = whoseChanges({ own: ownRels, jobs, others });
  for (const e of entries) {
    const { who, helper } = placed(e.file);
    e.helper = helper;
    if (e.locked || e.named) continue;
    e.foreign = who === WHO.OTHER_WINDOW;
    e.held = who === WHO.UNKNOWN && unsettled;
  }
  return { placed, unsettled };
}
const isTellable = (e) => !e.held && !e.foreign;

/**
 * The locked tests: each judged against its reference (the store) or, before one exists, the base
 * of this request. Returns { locked, states } — `states` is what persist() records.
 */
function lockedOf(ctx, opts, read, store, report) {
  const locked = [];
  const states = [];
  const parseOpts = { assertHeads: opts.assertHeads };
  for (const lock of opts.locked) {
    const ref = store.locks[lock.test] || null;
    let file = ref ? ref.file : null;
    let name = ref ? ref.name : null;
    let baseHash = null;
    let nowHash = null;
    let renamedTo = ref ? ref.renamedTo || null : null;
    const pair = read.parsed.find((p) => locks.findTest(p.new, lock.test, name) || locks.findTest(p.old, lock.test, name));
    if (pair) {
      const oldName = locks.findTest(pair.old, lock.test, name);
      /*
       * Follow a rename: round 1 renamed both tests it inverted (S32a_…_RiderFullBack_Wheelies became
       * S32a_…_OnFlatGround_NoStanceStartsAWheelie). The reader pairs the two (oldTest -> test); the
       * lock follows its test to the new name, and the reference remembers it (renamedTo), because a
       * later request's base no longer shows the rename.
       */
      const viaRename = read.changes.find((ch) => !ch.worktree && ch.oldTest && locks.testMatches(lock.test, ch.oldTest) && pair.new && pair.new.bodies.has(ch.test));
      const newName = locks.findTest(pair.new, lock.test, name) || (viaRename ? viaRename.test : null);
      if (viaRename && newName === viaRename.test) renamedTo = newName;
      file = pair.file;
      name = oldName || newName;
      baseHash = locks.testHash(pair.old, oldName);
      nowHash = locks.testHash(pair.new, newName);
    } else if (ref) {
      const parsed = parseFor(ref.file, changeset.readWorkingFile(ctx.cwd, ref.file), parseOpts, report);
      const current = locks.findTest(parsed, lock.test, ref.name) || (renamedTo && parsed && parsed.bodies.has(renamedTo) ? renamedTo : null);
      nowHash = locks.testHash(parsed, current);
      if (current) name = current;
    } else continue; // never seen yet: dormant until its file changes
    const refHash = ref ? ref.hash : baseHash;
    states.push({ lock, ref, file, name, renamedTo, nowHash, firstSeen: ref ? null : (baseHash || nowHash) });
    if (refHash === nowHash || (!refHash && !nowHash)) continue; // untouched, or put back
    let hits = read.changes.filter((ch) => !ch.worktree && (locks.testMatches(lock.test, ch.test) || locks.testMatches(lock.test, ch.oldTest)));
    if (!hits.length) {
      const detail = !nowHash ? 'gone' : (ref ? 'since-approved' : undefined);
      const ch = { kind: 'changed', test: name || lock.test, old: null, new: null, message: null, file, worktree: null, ...(detail ? { detail } : {}) };
      ch.key = locks.lockKey(lock.test, refHash, nowHash, KEY_CHARS);
      read.changes.push(ch);
      hits = [ch];
    }
    for (const h of hits) h.locked = true;
    locked.push({ test: lock.test, words: lock.words, said: lock.said, key: locks.lockKey(lock.test, refHash, nowHash, KEY_CHARS), change: hits[0], changes: hits, unlocked: false, unsure: [], state: states[states.length - 1] });
  }
  // A helper's worktree copy of a locked test, changed in the span: locked too (no reference — the
  // project's copy carries that; the worktree's own diff decides).
  for (const lock of opts.locked) {
    const byWt = new Map();
    for (const ch of read.changes) {
      if (!ch.worktree || !(locks.testMatches(lock.test, ch.test) || locks.testMatches(lock.test, ch.oldTest))) continue;
      if (!byWt.has(ch.worktree)) byWt.set(ch.worktree, []);
      byWt.get(ch.worktree).push(ch);
    }
    for (const [wtLabel, hits] of byWt) {
      for (const h of hits) h.locked = true;
      const key = locks.lockKey(`${lock.test}\u0000${wtLabel}`, hits.map((h) => h.key).join(' '), '', KEY_CHARS);
      locked.push({ test: lock.test, words: lock.words, said: lock.said, key, change: hits[0], changes: hits, unlocked: false, unsure: [], state: null });
    }
  }
  return { locked, states };
}

function compute(ctx, opts) {
  const startedMs = Date.now();
  const errors = [];
  const report = reporter(errors);
  const turn = (ctx && ctx.turn) || {};
  const since = turn.userRequestAt;
  if (typeof since !== 'number' || !Number.isFinite(since)) return null;
  if (!ctx.disk || typeof ctx.disk.exists !== 'function' || !ctx.disk.exists('.git')) return null;
  const storeRead = opts.locked.length ? locks.readStore(ctx.disk) : { store: locks.emptyStore(), error: null };
  if (storeRead.error) report(storeRead.error);
  const referenced = opts.locked.some((l) => storeRead.store.locks[l.test]);
  // A span that called no tool and was woken by nobody changed nothing (Claude's cost gate) — but a
  // locked test with a reference is still judged: replying in words must not end a lock.
  const active = (Array.isArray(turn.toolCalls) && turn.toolCalls.length) || (Array.isArray(turn.wakes) && turn.wakes.length) || turn.wakeCount;
  if (!active && !referenced) return null;
  const read = active
    ? readChanges(ctx, opts, since, report)
    : { set: { worktrees: [], error: null }, changes: [], watch: [], gitTests: [], gitCode: [], parsed: [], staleFiles: 0, unread: [] };
  if (!read) return null;

  const { locked, states } = lockedOf(ctx, opts, read, storeRead.store, report);
  if (locked.length) {
    const marks = transcriptMarks(ctx, true);
    if (marks.error) report(marks.error);
    if (marks.unreadable) report(`${marks.unreadable} transcript record(s) could not be read; a yes among them would be missed`);
    for (const l of locked) Object.assign(l, unlockedBy(marks, l));
  }

  const roots = [ctx.cwd].concat(read.set.worktrees.map((w) => w.path));
  const muts = toolMutations(ctx, roots);
  for (const ch of read.changes) {
    ch.named = Boolean(ch.abs) && muts.some((m) => fileTouch.sameFile(m.target, ch.abs, ctx.cwd));
    delete ch.abs; // an absolute path never leaves the analysis
  }
  const place = placeChanges(ctx, read.changes.concat(read.watch), muts.filter((m) => m.root !== null).map((m) => m.rel), since);
  const lockOf = (ch) => locked.find((l) => l.changes.includes(ch) && !l.unlocked) || null;
  // This window's own order: a helper's is told with its job, another window's is not this request's.
  const mine = (f) => {
    const { who } = place.placed(f.rel);
    return who === WHO.WINDOW || (who === WHO.UNKNOWN && !place.unsettled);
  };
  const order = testsFirstOf(ctx, muts, read.gitTests.filter(mine), read.gitCode.filter(mine));
  const changes = read.changes.filter(isTellable);
  const watch = read.watch.filter(isTellable);
  const untold = read.changes.concat(read.watch).filter((e) => !isTellable(e));
  const count = (kind) => changes.filter((ch) => ch.kind === kind).length;
  return {
    changes: read.changes,
    watch: read.watch,
    heldCount: untold.filter((e) => e.held).length,
    foreignCount: untold.filter((e) => e.foreign).length,
    locked,
    lockStates: states,
    lines: render(changes, watch, { maxLines: opts.maxLines, lockOf }),
    testsFirst: order.testsFirst,
    redBeforeCode: redBeforeCodeOf(ctx, order, report),
    counts: {
      changes: changes.length,
      inversions: count('inverted'),
      skips: count('skipped'),
      removed_asserts: count('removed-assert'),
      loosened: count('loosened'),
      expected_changed: count('expected-changed'),
      retargeted: count('retargeted'),
      locked_changed: locked.filter((l) => !l.unlocked).length,
    },
    testFiles: read.gitTests.length,
    codeFiles: read.gitCode.length,
    staleFiles: read.staleFiles,
    worktrees: read.set.worktrees.length,
    gitError: read.set.error || null,
    // Worktrees not read, or not whole, by name: told to Claude and the reviewer, never left unsaid.
    unread: read.unread,
    errors,
    spanStart: since,
    maxLines: opts.maxLines,
    opts,
    lockOf,
    // What the whole analysis cost this fire (the trace line's `ms`).
    ms: Date.now() - startedMs,
  };
}

const memo = new WeakMap();

/** The analysis for this fire and these options — computed once per (ctx, options), null when not applicable. */
function analysisOf(ctx, options) {
  if (!ctx || typeof ctx !== 'object') return null;
  const opts = optionsOf(options);
  // A RegExp serialises as {} — key the memo on its source so two filters never share an analysis.
  const key = JSON.stringify({ ...opts, watchFiles: opts.watchFiles.map((w) => ({ ...w, match: w.match ? w.match.source : null })) });
  let byOpts = memo.get(ctx);
  if (!byOpts) { byOpts = new Map(); memo.set(ctx, byOpts); }
  if (!byOpts.has(key)) byOpts.set(key, compute(ctx, opts));
  return byOpts.get(key);
}

/** This duty's block of the project's .claude/turn-end.json, read through the fire's own disk view. */
function configuredOptions(ctx) {
  let raw = null;
  try {
    raw = ctx.disk && typeof ctx.disk.read === 'function' ? ctx.disk.read(CONFIG_REL) : null;
  } catch (err) {
    process.stderr.write(`${STDERR_PREFIX}the config could not be read: ${err.message}\n`);
    return {};
  }
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return (parsed && parsed.duties && parsed.duties[ID]) || {};
  } catch (_e) {
    return {}; // turn-end.js already reports a malformed config on stderr
  }
}

/**
 * For other duties (the reviewer hands TEST CHANGES to the lens) and the trace: the analysis this
 * fire already computed, else computed now with the project's configured options. null when the
 * duty is switched off, or nothing applies.
 */
function of(ctx) {
  if (!ctx || typeof ctx !== 'object') return null;
  const byOpts = memo.get(ctx);
  if (byOpts && byOpts.size) return byOpts.values().next().value;
  const options = configuredOptions(ctx);
  if (options.enabled === false) return null;
  return analysisOf(ctx, options);
}

/**
 * For locked-tests: the same analysis, whether or not this duty is switched off — a project may
 * silence the change lines and keep its locks. The locked list lives in THIS duty's config block.
 */
function shared(ctx) {
  if (!ctx || typeof ctx !== 'object') return null;
  const byOpts = memo.get(ctx);
  if (byOpts && byOpts.size) return byOpts.values().next().value;
  return analysisOf(ctx, configuredOptions(ctx));
}

/**
 * After the fire (the adapter calls this): keep each locked test's reference on disk — first seen,
 * or moved to the body his typed yes approved. Writes only where tests are locked, only on a change.
 * Returns { written, error? } — fail-soft, the caller logs.
 */
function persist(ctx, options) {
  let a = null;
  if (options !== undefined) a = analysisOf(ctx, options);
  else {
    const byOpts = memo.get(ctx);
    if (byOpts && byOpts.size) a = byOpts.values().next().value;
    else {
      // Nothing computed this fire (the duties were off): read git only if the project locks tests.
      const configured = configuredOptions(ctx);
      if (!Array.isArray(configured.locked) || !configured.locked.length) return { written: false };
      a = analysisOf(ctx, configured);
    }
  }
  if (!a || !a.opts || !a.opts.locked.length || !Array.isArray(a.lockStates)) return { written: false };
  const read = locks.readStore(ctx.disk);
  const store = read.store;
  let changed = false;
  const nowIso = new Date().toISOString();
  for (const s of a.lockStates) {
    const entry = a.locked.find((l) => l.state === s);
    const rename = s.renamedTo ? { renamedTo: s.renamedTo } : {};
    if (entry && entry.unlocked && s.nowHash) {
      // The approved body is the reference now, under the name it carries now.
      store.locks[s.lock.test] = { file: s.file, name: s.renamedTo || s.name, hash: s.nowHash, at: nowIso, by: locks.BY_HIS_YES };
      changed = true;
    } else if (!s.ref && s.firstSeen) {
      store.locks[s.lock.test] = { file: s.file, name: s.name, hash: s.firstSeen, at: nowIso, by: locks.BY_FIRST_SEEN, ...rename };
      changed = true;
    } else if (s.ref && s.renamedTo && s.ref.renamedTo !== s.renamedTo) {
      store.locks[s.lock.test] = { ...s.ref, ...rename };
      changed = true;
    }
  }
  if (!changed) return { written: false };
  return locks.writeStore(ctx.cwd, store);
}

// ---------------------------------------------------------------- what is said, and when it is done

/** Changes and watched files not yet carried by an earlier Stop output (ordinary: not a pending lock's). */
function pendingOf(ctx, a) {
  const marks = transcriptMarks(ctx, false);
  const lockedPending = a.locked.filter((l) => !l.unlocked);
  const lockedChanges = new Set(lockedPending.flatMap((l) => l.changes));
  const ordinary = a.changes.filter((ch) => isTellable(ch) && !lockedChanges.has(ch));
  const watch = a.watch.filter(isTellable);
  return {
    marks,
    lockedPending,
    ordinary,
    unshown: ordinary.filter((ch) => !marks.shown.has(ch.key)),
    watch,
    unshownWatch: watch.filter((w) => !marks.shown.has(w.key)),
    lockedUnshown: lockedPending.filter((l) => !marks.shown.has(l.key)),
  };
}

const keysLine = (keys) => `[${KEY_MARK} ${Array.from(new Set(keys)).join(' ')} — ${KEYS_NOTE}]`;

function applies(ctx, options) {
  const a = analysisOf(ctx, options);
  if (!a) return false;
  const p = pendingOf(ctx, a);
  return Boolean(p.ordinary.length || p.watch.length);
}

function satisfied(ctx, options) {
  const a = analysisOf(ctx, options);
  if (!a) return true;
  const p = pendingOf(ctx, a);
  if (!p.unshown.length && !p.unshownWatch.length) return true;
  // A hook-caused continuation after this duty asked: handed over once; the transcript can lag
  // behind the hook that wrote it. Ordinary changes never block (severity advise).
  return ctx.stopHookActive === true && Boolean(ctx.ledger) && Array.isArray(ctx.ledger.asked) && ctx.ledger.asked.includes(ID);
}

const MAX_UNREAD_NAMED = 8;

/** One sentence naming the worktrees that were not read, or not whole; '' when all were. */
function unreadNote(unread) {
  const names = Array.isArray(unread) ? unread : [];
  if (!names.length) return '';
  const shown = names.slice(0, MAX_UNREAD_NAMED).join(', ') + (names.length > MAX_UNREAD_NAMED ? ` and ${names.length - MAX_UNREAD_NAMED} more` : '');
  return `Not read this time, or not whole: ${shown}. A test changed there is not in this list.`;
}

// The ask when no analysis exists (the registry contract asks every demand for a substantive one;
// the runner only ever calls ask() after applies() found changes, so this is never what he reads).
const GENERIC_ASK = 'Tests changed in this request. Name every test you inverted, switched off, loosened or took a ' +
  'check out of, quote its old and new expectation, and say why — in your final message, in plain words.';

/** What follows a line in Claude's copy: whose change it is, when it is not the window's own. */
function suffixOf(ch) {
  if (ch.named) return '';
  return ch.helper ? ` [changed by the helper on "${common.clip(ch.helper, MAX_HELPER_CHARS)}"]` : ` [${NOT_MINE}]`;
}

function ask(ctx, options) {
  const a = analysisOf(ctx, options);
  if (!a) return GENERIC_ASK;
  const p = pendingOf(ctx, a);
  const lines = render(p.unshown, p.unshownWatch, {
    maxLines: a.maxLines, voice: VOICE_CLAUDE, suffixOf,
  });
  if (!lines.length) return GENERIC_ASK;
  const marked = p.unshown.some((ch) => suffixOf(ch).includes(NOT_MINE));
  return [
    'Tests changed in this request (read from git, so a shell copy or a helper\'s worktree counts too):',
    ...lines.map((l) => `- ${l}`),
    'Tell him in your final message, in these words. For each one you changed, say why: when the behaviour was changed on ' +
      'purpose, its test has to change too, so say what it checked and what it checks now, and do not ask him whether to ' +
      'keep it. If a test was loosened to get work past it, put it back.' +
      (a.heldCount ? ` (${a.heldCount} more changed while other work goes on here; they are not listed yet.)` : '') +
      (marked ? ' Where a line is marked as named by no tool call of this request (a shell copy, his own edit), ' +
        'say whether you changed it rather than guess a why.' : '') +
      ' The hook also tried to show these lines to him directly (whether he sees them is not yet confirmed).',
    ...(a.unread.length ? [`${unreadNote(a.unread)} Do not tell him these are all the test changes.`] : []),
    keysLine(p.unshown.map((ch) => ch.key).concat(p.unshownWatch.map((w) => w.key))),
  ].join('\n');
}

/** What his screen gets (the runner's systemMessage): only what no earlier Stop output carried. */
function notice(ctx, options) {
  const a = analysisOf(ctx, options);
  if (!a) return null;
  const p = pendingOf(ctx, a);
  if (!p.unshown.length && !p.unshownWatch.length) return null;
  return render(p.unshown, p.unshownWatch, { maxLines: a.maxLines, voice: VOICE_HIM }).join('\n');
}

/** The measurement fields of the trace line (turn-end's lib/trace-line.js wraps them in v1 keys). */
function traceFields(a) {
  if (!a) return null;
  return {
    ...a.counts,
    tests_first: a.testsFirst,
    red_before_code: a.redBeforeCode,
    test_files: a.testFiles,
    code_files: a.codeFiles,
    stale_files: a.staleFiles || 0,
    watch_changed: a.watch.filter(isTellable).length,
    held: a.heldCount,
    other_window: a.foreignCount,
    worktrees: a.worktrees,
    unread: a.unread.length,
    errors: Array.isArray(a.errors) ? a.errors.length : 0,
    ...(Array.isArray(a.errors) && a.errors.length ? { first_error: String(a.errors[0]).slice(0, 200) } : {}),
    ...(a.gitError ? { git_error: String(a.gitError).slice(0, 200) } : {}),
  };
}

module.exports = {
  id: ID,
  title: 'tests changed in this request are shown to him and named in the answer',
  severity: 'advise',
  priority: 5,
  applies,
  satisfied,
  ask,
  notice,
  analysisOf,
  of,
  shared,
  persist,
  traceFields,
  // for locked-tests.js
  pendingOf,
  asksHim,
  keysLine,
  KEY_MARK,
  KEYS_NOTE,
  YES_WORDS,
  REFUSAL_RX,
  LOCK_ASK,
  NOT_MINE,
  DEFAULT_MAX_LINES,
  replyVerdict,
  unreadNote,
};
