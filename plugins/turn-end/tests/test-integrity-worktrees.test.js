'use strict';
/*
 * test-integrity in a project with many worktrees: every copy is read, side by side, and a part that
 * could not be read is named instead of passing for "nothing changed there".
 *
 * WHY (measured from the traces, 22-29 Dec 2026): in one of the owner's games with up to 53
 * worktrees the reader asked git three or four questions per worktree, one after another. A typical
 * read took 15.9 s, and 498 of 810 stopped at the 15 s deadline with worktrees left unread. Nobody
 * was told: the only trace of it was a field in the trace file. Worse, a file whose old version
 * could not be fetched in time was compared with an empty text.
 *
 * The expected answers come from plain git, asked one worktree at a time: the newest first-parent
 * commit no later than his message, and the files that differ from it. Written BEFORE the change.
 */

const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { buildContext, extractTurn } = require('../lib/context');
const changeset = require('../lib/test-patterns/changeset');
const { runGit, runGitAll } = require('../lib/test-patterns/git-run');
const ti = require('../lib/duties/test-integrity');
const ql = require('../lib/duties/quality-lens');
const { sequence, writeTranscript, BASE_AT } = require('./fixtures/whose-words/span-records');
const gf = require('./fixtures/test-integrity/git-fixture');

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    const r = fn();
    assert.ok(!(r && typeof r.then === 'function'), 'async body in a sync check');
    passed++;
  } catch (err) {
    failed++;
    console.error(`FAIL: ${name}\n      ${err && err.stack ? err.stack.split('\n').slice(0, 4).join('\n      ') : err}`);
  }
}

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'turn-end-ti-worktrees-'));
const TEST_REL = 'tests/board.test.js';
const CODE_REL = 'src/board.js';
const testText = (n) => `test('a rook slides', () => {\n  expect(slide(3)).toBe(${n});\n});\n`;
const SPECS = ['*.js'];
const PROMPT = 'prompt-owner-1';
const LONG_DEADLINE_MS = 60000;

/** Run `fn` with stderr caught: { value, stderr }. */
function quietly(fn) {
  const orig = process.stderr.write;
  const lines = [];
  process.stderr.write = (s) => { lines.push(String(s)); return true; };
  try { return { value: fn(), stderr: lines.join('') }; } finally { process.stderr.write = orig; }
}

/** Swap one exported function of changeset.js for the length of `fn`. */
function withReader(name, replacement, fn) {
  const orig = changeset[name];
  changeset[name] = replacement(orig);
  try { return fn(); } finally { changeset[name] = orig; }
}

/*
 * One repository, five copies, each a different way a base or a change set can go wrong:
 *   main      a commit during the request, an uncommitted change, a new file
 *   idle      nothing happened since long before the request
 *   merged    a branch with OLD commits merged in during the request (first parent decides the base)
 *   renamed   a test moved and edited, another deleted
 *   (detached) a commit during the request on no branch, on top of one from before it
 */
function family() {
  const base = path.join(TMP, 'family');
  const root = path.join(base, 'main');
  gf.makeRepo(root, { [TEST_REL]: testText(3), [CODE_REL]: 'let a = 1;\n', 'tests/queen.test.js': testText(8).repeat(4), 'notes.md': 'x\n' });
  const wt = {};
  for (const name of ['idle', 'merged', 'renamed', 'side', 'loose']) wt[name] = gf.addWorktree(root, path.join(base, `wt-${name}`), name);

  gf.write(root, CODE_REL, 'let a = 2;\n');
  gf.commitAll(root, 'during', gf.IN_SPAN_AT);
  gf.write(root, TEST_REL, testText(9));
  gf.write(root, 'tests/new.test.js', testText(1));

  gf.write(wt.side, 'src/side.js', 'let s = 1;\n');
  gf.commitAll(wt.side, 'side, before the request', gf.BEFORE_SPAN_AT);
  gf.git(wt.merged, ['merge', '-q', '--no-ff', '-m', 'merge side', 'side'], gf.IN_SPAN_AT);

  gf.git(wt.renamed, ['mv', 'tests/queen.test.js', 'tests/lady.test.js']);
  fs.rmSync(path.join(wt.renamed, TEST_REL));

  gf.write(wt.loose, CODE_REL, 'let a = 7;\n');
  gf.commitAll(wt.loose, 'before', gf.BEFORE_SPAN_AT);
  gf.git(wt.loose, ['checkout', '-q', '--detach']);
  gf.write(wt.loose, CODE_REL, 'let a = 8;\n');
  gf.commitAll(wt.loose, 'during, on no branch', gf.IN_SPAN_AT);
  return { root, wt };
}

/** The same question asked of plain git, one worktree at a time: path -> { base, files }. */
function askedOneByOne(root, since) {
  const out = {};
  const lines = (text) => text.split(/\r?\n/).filter(Boolean);
  for (const l of lines(gf.git(root, ['worktree', 'list', '--porcelain']))) {
    if (!l.startsWith('worktree ')) continue;
    const dir = l.slice('worktree '.length);
    const base = gf.git(dir, ['rev-list', '-1', '--first-parent', `--before=${new Date(since).toISOString()}`, 'HEAD']).trim();
    const files = lines(gf.git(dir, ['diff', '--name-status', '-M', base, '--', ...SPECS]))
      .map((row) => { const p = row.split('\t'); return `${p[0].charAt(0)} ${p[1]} ${p[p.length - 1]}`; });
    for (const p of lines(gf.git(dir, ['ls-files', '--others', '--exclude-standard', '--', ...SPECS]))) files.push(`A ${p} ${p}`);
    out[dir] = { base, files };
  }
  return out;
}
const readAs = (set) => Object.fromEntries(set.worktrees.map((w) => [w.path, { base: w.base, files: w.files.map((f) => `${f.status} ${f.oldPath} ${f.path}`) }]));

const fam = family();

function ctxFor(root) {
  const s = sequence();
  s.owner(0, PROMPT, 'make rooks slide further');
  s.tool(10, 'toolu_1', 'Bash', { command: 'cp a b' });
  s.result(11, PROMPT, 'toolu_1', 'ok');
  s.say(900, 'Rooks slide further.');
  const transcript = writeTranscript(path.join(TMP, `t-${Math.random().toString(36).slice(2, 9)}.jsonl`), s.records);
  const payload = { cwd: root, session_id: 's', prompt_id: PROMPT, transcript_path: transcript, stop_hook_active: false, last_assistant_message: 'Rooks slide further.' };
  return buildContext(payload, root, { promptId: PROMPT, ownerPromptId: PROMPT, fires: 0, asked: [] }, extractTurn(transcript));
}

// ---------------------------------------------------------------- the same answer as one by one
check('every worktree gets the base and the files plain git gives when asked one by one', () => {
  const set = changeset.readChangeSet(fam.root, BASE_AT, { pathspecs: SPECS });
  assert.strictEqual(set.error, null);
  assert.deepStrictEqual(set.unread, []);
  assert.strictEqual(set.worktrees.length, 6);
  assert.deepStrictEqual(readAs(set), askedOneByOne(fam.root, BASE_AT));
});
check('the same holds for a request that began before the first commit, and for one that begins now', () => {
  for (const since of [Date.parse('2026-01-01T00:00:00Z'), Date.now()]) {
    const set = changeset.readChangeSet(fam.root, since, { pathspecs: SPECS });
    const want = askedOneByOneOrEmpty(since);
    assert.deepStrictEqual(readAs(set), want, new Date(since).toISOString());
  }
});
/** Before the first commit there is no base: everything is new, measured against the empty tree. */
function askedOneByOneOrEmpty(since) {
  if (since > Date.parse(gf.BEFORE_SPAN_AT)) return askedOneByOne(fam.root, since);
  const out = {};
  for (const dir of [fam.root, ...Object.values(fam.wt)]) {
    const key = dir.replace(/\\/g, '/');
    const split = (args) => gf.git(dir, args).split(/\r?\n/).filter(Boolean);
    out[key] = {
      base: changeset.EMPTY_TREE,
      files: split(['diff', '--name-status', changeset.EMPTY_TREE, '--', ...SPECS]).map((r) => { const p = r.split('\t'); return `${p[0]} ${p[1]} ${p[1]}`; })
        .concat(split(['ls-files', '--others', '--exclude-standard', '--', ...SPECS]).map((p) => `A ${p} ${p}`)),
    };
  }
  return out;
}
check('a commit made in the very second of his message is the base, as git reads "before"', () => {
  const at = Date.parse(gf.IN_SPAN_AT) + 400; // his message, 0.4 s into the commit's second
  const set = changeset.readChangeSet(fam.root, at, { pathspecs: SPECS });
  assert.deepStrictEqual(readAs(set), askedOneByOne(fam.root, at));
});
check('old versions come back by their id, one read for all copies; an absent one is null', () => {
  const set = changeset.readChangeSet(fam.root, BASE_AT, { pathspecs: SPECS });
  const files = set.worktrees.flatMap((w) => w.files.map((f) => ({ ...f, wt: w })));
  const old = changeset.readBlobs(fam.root, files.map((f) => f.oldOid));
  assert.ok(files.some((f) => !f.oldOid) && files.some((f) => f.oldOid), 'both kinds are present');
  for (const f of files) {
    if (f.oldOid) assert.strictEqual(old.get(f.oldOid), gf.git(f.wt.path, ['show', `${f.wt.base}:${f.oldPath}`]), f.path);
    else assert.strictEqual(f.status, 'A', f.path);
  }
});

// ---------------------------------------------------------------- side by side, bounded, never thrown
check('many git calls answer in the order asked, and a failing one costs only itself', () => {
  const jobs = [];
  for (let i = 0; i < 12; i++) jobs.push({ args: ['rev-parse', i % 2 ? 'HEAD' : '--show-toplevel'], cwd: i % 2 ? fam.wt.loose : fam.root });
  jobs.splice(5, 0, { args: ['rev-parse', '--verify', 'no-such-name'], cwd: fam.root });
  const got = runGitAll(jobs, { timeoutMs: LONG_DEADLINE_MS });
  assert.strictEqual(got.length, jobs.length);
  assert.deepStrictEqual(got.map((r) => r.ok), jobs.map((_j, i) => i !== 5));
  assert.ok(/exited/.test(got[5].error), got[5].error);
  got.forEach((r, i) => { if (i !== 5) assert.strictEqual(r.stdout, runGit(jobs[i].args, jobs[i].cwd).stdout); });
});
check('a folder that is gone answers with an error, never a throw', () => {
  const got = runGitAll([{ args: ['status'], cwd: path.join(TMP, 'nowhere') }, { args: ['rev-parse', 'HEAD'], cwd: fam.root }], { timeoutMs: LONG_DEADLINE_MS });
  assert.strictEqual(got[0].ok, false);
  assert.ok(got[0].error);
  assert.strictEqual(got[1].ok, true);
});
check('past its time every unanswered call says "deadline"', () => {
  const got = runGitAll(Array.from({ length: 40 }, () => ({ args: ['log', '--all'], cwd: fam.root })), { timeoutMs: 1 });
  assert.strictEqual(got.length, 40);
  assert.ok(got.some((r) => r.deadline), JSON.stringify(got[39]));
  assert.ok(got.every((r) => r.ok || (r.deadline && r.error)), 'each one is answered or says why not');
});

// ---------------------------------------------------------------- what was not read is named
/** The real git, except that some copies' questions never come back in time. */
const lateFor = (...names) => (jobs, opts) => runGitAll(jobs, opts).map((r, i) => (names.some((nm) => jobs[i].cwd.replace(/\\/g, '/').endsWith(nm))
  ? { ok: false, stdout: '', stderr: '', error: changeset.DEADLINE_ERROR, deadline: true } : r));

check('copies the deadline cut off are named; the others are read', () => {
  const set = changeset.readChangeSet(fam.root, BASE_AT, { pathspecs: SPECS, runAll: lateFor('wt-merged', 'wt-loose') });
  assert.ok(/deadline/.test(set.error), set.error);
  assert.deepStrictEqual(set.unread.map((u) => u.replace(/detached \w+/, 'detached')), ['detached', 'merged'].sort());
  assert.strictEqual(set.worktrees.length, 4);
});
check('Claude is told which part was not read, beside the changes that were', () => {
  const ask = withReader('readChangeSet', (orig) => (root, since, o) => orig(root, since, { ...o, runAll: lateFor('wt-merged') }), () => {
    const ctx = ctxFor(fam.root);
    assert.ok(ti.applies(ctx, {}));
    return ti.ask(ctx, {});
  });
  assert.ok(/not read/i.test(ask) && ask.includes('merged'), ask);
  assert.ok(!/not read/i.test(ti.ask(ctxFor(fam.root), {})), 'and nothing of the kind when all was read');
});
check('the reviewer is told too, even when no change was found', () => {
  const section = ql.testsSection({ lines: [], locked: [], testsFirst: null, redBeforeCode: null, earlier: 0, held: 0, unread: ['merged'] });
  assert.ok(/not read/i.test(section) && section.includes('merged'), section);
});
check('old versions that could not be fetched: the file is named as not read, never compared with an empty text', () => {
  const failing = () => { const m = new Map(); m.error = changeset.DEADLINE_ERROR; return m; };
  const { value: a } = quietly(() => withReader('readBlobs', () => failing, () => ti.analysisOf(ctxFor(fam.root), {})));
  assert.deepStrictEqual(a.changes, []);
  assert.ok(a.unread.length, JSON.stringify(a.unread));
  assert.ok(a.errors.some((e) => /could not be read/.test(e)), JSON.stringify(a.errors));
});

// ---------------------------------------------------------------- the findings are the ones a plain read gives
check('the same edit in many copies is one finding, named from the project; a different one is its own', () => {
  const base = path.join(TMP, 'copies');
  const root = path.join(base, 'main');
  gf.makeRepo(root, { [TEST_REL]: testText(3), [CODE_REL]: 'let a = 1;\n' });
  for (const [i, n] of [9, 9, 5, 5].entries()) gf.write(gf.addWorktree(root, path.join(base, `wt-${i}`), `b${i}`), TEST_REL, testText(n));
  gf.write(root, TEST_REL, testText(9));
  const a = ti.analysisOf(ctxFor(root), {});
  assert.deepStrictEqual(a.changes.map((c) => [c.kind, c.worktree]), [['expected-changed', null], ['expected-changed', 'b2']]);
  assert.strictEqual(a.testFiles, 3, 'the project\'s copy, and the two that differ from it');
});
check('a clean committed copy and an uncommitted copy of the same text are the same change', () => {
  const base = path.join(TMP, 'clean-dirty');
  const root = path.join(base, 'main');
  gf.makeRepo(root, { [TEST_REL]: testText(3) });
  const wt = gf.addWorktree(root, path.join(base, 'wt'), 'job');
  gf.write(wt, TEST_REL, testText(9));
  gf.commitAll(wt, 'during', gf.IN_SPAN_AT);
  gf.write(root, TEST_REL, testText(9));
  const a = ti.analysisOf(ctxFor(root), {});
  assert.deepStrictEqual(a.changes.map((c) => c.worktree), [null]);
  assert.strictEqual(a.testFiles, 1);
});

check('one id is one text only where the bytes agree: a copy with other line endings is read for itself', () => {
  // Real (2026-12-29, one of his games): the project held a test with Windows line endings, a helper's
  // copy the same test with plain ones, and only the copy's own comparison showed a test it had dropped.
  const base = path.join(TMP, 'endings');
  const root = path.join(base, 'main');
  gf.makeRepo(root, { [TEST_REL]: testText(3) });
  const wt = gf.addWorktree(root, path.join(base, 'wt'), 'job');
  const files = changeset.makeWorkingFiles();
  gf.write(root, TEST_REL, testText(9).replace(/\n/g, '\r\n'));
  gf.write(wt, TEST_REL, testText(9));
  const [a, b] = [{ path: root }, { path: wt }];
  const f = { path: TEST_REL, newOid: 'one-id' };
  assert.strictEqual(files.same(b, f, a, f), false);
  assert.strictEqual(files.text(a, f), testText(9).replace(/\n/g, '\r\n'));
  assert.strictEqual(files.text(b, f), testText(9));
  assert.strictEqual(files.same(a, f, a, f), true);
  assert.strictEqual(files.text(a, { path: 'gone.test.js', newOid: null }), null);
});

try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (_e) { /* best effort */ }
const total = passed + failed;
console.log(`\n${passed}/${total} checks passed`);
if (failed) {
  console.error(`${failed} FAILED`);
  process.exit(1);
}
