'use strict';
/*
 * test-patterns/changeset.js — what changed in this owner request, read from GIT STATE: for the
 * project and every git worktree of the same repository, the net change from the last commit
 * before the request began to the working tree as it is now.
 *
 * WHY STATE (measured, one of the owner's game projects, 2026-09-27..30): the tests that were
 * bent were written by an overnight helper in a separate worktree, stashed, and brought into the
 * main tree on 29 Sep by a shell loop (`git checkout $S -- "$f"` per file). No Edit or Write call
 * ever named them, so anything reading tool calls saw nothing. Git sees all of it.
 *
 * THE BASE (Claude's design): per worktree, the newest FIRST-PARENT commit of HEAD dated no later than
 * the request (git's `--before`, which counts whole seconds), else the empty tree. `git diff <base>`
 * then covers both halves the spec names — commits made during the request and working-tree changes
 * not yet committed — in one read. First-parent, because a branch merged in during the request
 * carries older commits that must not become the base.
 *
 * HOW MANY QUESTIONS (2026-12-30). It used to ask git three or four things per worktree, one after
 * another: measured from the traces of 22-29 Dec, a game with up to 53 worktrees took 15.9 s at the
 * median, and 498 of its 810 reads stopped at the deadline with worktrees unread. Every worktree is
 * still read; what changed is how:
 *   - all bases from ONE call. A HEAD no newer than the request is its own base, so only commits
 *     newer than the request matter, and all worktrees share one history (basesOf);
 *   - two calls per worktree, the diff and the untracked files, side by side (git-run.js);
 *   - the diff also names each file's old and new version by git's id (--raw), so an identical text
 *     in many worktrees is fetched, read from disk and analysed once (readBlobs, makeWorkingFiles).
 *
 * COST: every read is limited by pathspecs (source extensions + the project's globs). Measured
 * 2026-10-02 on the owner's largest project: the unrestricted diff took 1.1 s (196 data files
 * rewritten by line-ending conversion), the restricted one 0.09 s.
 *
 * ONE DEADLINE (the review of 2026-10-02): a budget spans every git call of the read
 * (readChangeSet hands it on to readBlobs), because a pass over the hook's 420 s timeout
 * (hooks/hooks.json) loses EVERY duty's output for that fire. Past it, reading stops, what was
 * read is kept, `error` says "deadline", and `unread` names each worktree that was not read, or not
 * whole, for whatever reason: the duty tells Claude and the reviewer, because an unread part must
 * never pass for "nothing changed there".
 *
 * TOUCHED IN THE SPAN (the same review): `git diff <base>` also holds uncommitted work from BEFORE
 * his message. touchedMs gives a file's last write as max(mtime, ctime): a copy that keeps the
 * source's old mtime (PowerShell Copy-Item, cp -p) still gets a fresh ctime — probed on this machine
 * 2026-10-02: after Copy-Item, mtime three days old, ctime the copy's moment.
 *
 * Read-only: rev-parse, worktree list, rev-list, diff, ls-files, cat-file. Never a write. Every
 * failure is returned as `error` (never thrown), so a hook calling this cannot crash on it.
 */

const fs = require('fs');
const path = require('path');
const { runGit, runGitAll, GIT_TIMEOUT_MS, DEADLINE_ERROR } = require('./git-run');

const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';
// The whole read's budget (Claude's number): well inside the hook's 420 s timeout, which must also
// cover the recall judge (up to 300 s, lib/judges/claude-p.js) on a fire where context-recall runs.
const DEFAULT_DEADLINE_MS = 15000;
const MS_PER_SECOND = 1000;
// A test file past this is a generated fixture, not something a person bends by hand.
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const NO_OBJECT_RX = /^0+$/; // how git writes "no such version" and "not stored: read the file"

/** A deadline shared by every git call of one read: { left() -> ms, spent() -> ms }. */
function makeBudget(deadlineMs = DEFAULT_DEADLINE_MS, now = Date.now) {
  const start = now();
  return { left: () => start + deadlineMs - now(), spent: () => now() - start, deadlineMs };
}

/** A git runner bound to a budget: past it, no call is made — the result says "deadline". */
function budgeted(git, budget) {
  return (args, cwd, opts = {}) => {
    const left = budget.left();
    if (left <= 0) return { ok: false, stdout: opts.raw ? Buffer.alloc(0) : '', stderr: '', error: DEADLINE_ERROR, deadline: true };
    return git(args, cwd, { ...opts, timeoutMs: Math.min(GIT_TIMEOUT_MS, left) });
  };
}

const samePath = (a, b) => {
  const n = (p) => path.resolve(p).replace(/\\/g, '/').replace(/\/+$/, '');
  return process.platform === 'win32' ? n(a).toLowerCase() === n(b).toLowerCase() : n(a) === n(b);
};

/** `git worktree list --porcelain` -> [{ path, head, branch, detached, prunable }]. */
function parseWorktrees(text) {
  const out = [];
  let cur = null;
  for (const line of String(text || '').split(/\r?\n/)) {
    if (line.startsWith('worktree ')) {
      cur = { path: line.slice('worktree '.length), head: null, branch: null, detached: false, prunable: false, bare: false };
      out.push(cur);
    } else if (!cur) continue;
    else if (line.startsWith('HEAD ')) cur.head = line.slice(5);
    else if (line.startsWith('branch ')) cur.branch = line.slice(7).replace(/^refs\/heads\//, '');
    else if (line === 'detached') cur.detached = true;
    else if (line === 'bare') cur.bare = true;
    else if (line.startsWith('prunable')) cur.prunable = true;
  }
  return out;
}

/**
 * `git diff --raw --no-abbrev -M` -> [{ status, path, oldPath, oldOid, newOid }]. An oid is git's id
 * of that version's text. oldOid is null when the file did not exist at the base; newOid is null when
 * it was deleted, or when only the file on disk can say (changed since git last stored it).
 */
function parseRawDiff(text) {
  const oid = (v) => (NO_OBJECT_RX.test(v) ? null : v);
  const out = [];
  for (const line of String(text || '').split(/\r?\n/)) {
    if (!line.startsWith(':')) continue;
    const [meta, first, second] = line.split('\t');
    const [, , oldOid, newOid, status] = meta.split(' ');
    if (!status || first === undefined) continue;
    const moved = second !== undefined; // a rename or a copy names both paths
    out.push({ status: status.charAt(0), oldPath: first, path: moved ? second : first, oldOid: oid(oldOid), newOid: oid(newOid) });
  }
  return out;
}

/**
 * The base of every worktree from one call: the commits newer than the request that the HEADs reach
 * by first parents, each with its first parent. Following them down from a HEAD, the first commit
 * NOT in that list is the newest one no later than the request — git's own `rev-list -1
 * --first-parent --before`, asked once. Returns { of(head) -> base, error }.
 */
function basesOf(heads, sinceMs, call, root) {
  // --before keeps whole seconds up to and including the request's; "newer" starts one second on.
  const newerFrom = Math.floor(sinceMs / MS_PER_SECOND) + 1;
  const known = Array.from(new Set(heads.filter((h) => h && !NO_OBJECT_RX.test(h))));
  const firstParent = new Map();
  let error = null;
  if (known.length) {
    // A HEAD git cannot find must not cost the others their answer (--ignore-missing); its own diff names it.
    const r = call(['rev-list', '--first-parent', '--parents', '--ignore-missing', `--max-age=${newerFrom}`, ...known, '--'], root);
    if (!r.ok) error = r.error || 'the commits could not be listed';
    for (const line of String(r.stdout || '').split(/\r?\n/).filter(Boolean)) {
      const [commit, parent] = line.split(' ');
      firstParent.set(commit, parent || EMPTY_TREE);
    }
  }
  const of = (head) => {
    let at = head && !NO_OBJECT_RX.test(head) ? head : EMPTY_TREE; // a branch with no commit yet
    while (firstParent.has(at)) at = firstParent.get(at);
    return at;
  };
  return { of, error };
}

/** The name a worktree goes by when Claude or the reviewer is told about it. */
const nameOf = (wt) => (wt.isRoot ? 'the project itself' : wt.label);
const EVERYTHING = 'the project and its worktrees';

/**
 * The change set of one owner request.
 * @returns {{ worktrees: [{ path, label, isRoot, base, files: [{status, path, oldPath, oldOid, newOid, untracked?}] }],
 *             error: string|null, unread: string[], budget, notRepo?, partial? }}
 *   unread — the names of the worktrees not read, or not read whole (a deadline, a failing git call).
 */
function readChangeSet(root, sinceMs, { pathspecs = [], git = runGit, runAll, deadlineMs = DEFAULT_DEADLINE_MS, now = Date.now } = {}) {
  const budget = makeBudget(deadlineMs, now);
  const call = budgeted(git, budget);
  // An injected `git` answers the many calls too, one by one; the real one answers them side by side.
  const callAll = runAll || (git === runGit ? runGitAll : (jobs) => jobs.map((j) => call(j.args, j.cwd)));
  const deadlineNote = () => `${DEADLINE_ERROR}: the read stopped after ${budget.spent()} ms (budget ${deadlineMs} ms)`;
  const nothingRead = (error, rest = {}) => ({ worktrees: [], budget, unread: [EVERYTHING], error, ...rest });

  const top = call(['rev-parse', '--show-toplevel'], root);
  if (top.deadline) return nothingRead(deadlineNote(), { partial: true });
  // notRepo: an ordinary "nothing to read here" (a fake .git dir, a parent repo) — not a failure.
  if (!top.ok) return nothingRead(top.error || 'not a git repository', { notRepo: /not a git repository/i.test(`${top.stderr} ${top.error}`) });
  // The project root must BE the repository's top: a parent repo found above an unrelated
  // directory is not this project's history.
  if (!samePath(String(top.stdout).trim(), root)) return nothingRead('the project root is not a repository top-level', { notRepo: true });
  const list = call(['worktree', 'list', '--porcelain'], root);
  if (list.deadline) return nothingRead(deadlineNote(), { partial: true });
  if (!list.ok) return nothingRead(list.error || 'the worktrees could not be listed');

  const errors = [];
  const unread = [];
  const missed = (wt, why) => {
    if (!unread.includes(nameOf(wt))) unread.push(nameOf(wt));
    if (why) errors.push(`${nameOf(wt)}: ${why}`);
  };
  const present = [];
  for (const e of parseWorktrees(list.stdout)) {
    if (e.bare || e.prunable || !fs.existsSync(e.path)) continue;
    const isRoot = samePath(e.path, root);
    present.push({ path: e.path, label: isRoot ? null : (e.branch || (e.head ? `detached ${e.head.slice(0, 7)}` : 'worktree')), isRoot, head: e.head });
  }
  const bases = basesOf(present.map((wt) => wt.head), sinceMs, call, root);
  if (bases.error) {
    // Without the bases nothing can be compared; a guessed base would show changes that are not his request's.
    return { ...nothingRead(bases.error === DEADLINE_ERROR ? deadlineNote() : bases.error), unread: present.map(nameOf) };
  }
  for (const wt of present) wt.base = bases.of(wt.head);

  const diffs = present.map((wt) => ({ args: ['diff', '--raw', '--no-abbrev', '-M', wt.base, '--', ...pathspecs], cwd: wt.path }));
  // A file created and not yet committed is invisible to `git diff`: a new test file written by a
  // shell copy, a new gate script. Listed separately.
  const untracked = present.map((wt) => ({ args: ['ls-files', '--others', '--exclude-standard', '--', ...pathspecs], cwd: wt.path }));
  const answers = callAll(diffs.concat(untracked), { timeoutMs: Math.max(1, budget.left()) });

  const worktrees = [];
  let late = false;
  const failedOf = (wt, r) => {
    late = late || Boolean(r.deadline);
    missed(wt, r.deadline ? null : r.error);
  };
  present.forEach((wt, i) => {
    const diff = answers[i];
    const others = answers[present.length + i];
    if (!diff.ok) { failedOf(wt, diff); return; }
    const files = parseRawDiff(diff.stdout);
    if (others.ok) {
      const seen = new Set(files.map((f) => f.path));
      for (const p of String(others.stdout).split(/\r?\n/).filter(Boolean)) {
        if (!seen.has(p)) files.push({ status: 'A', path: p, oldPath: p, oldOid: null, newOid: null, untracked: true });
      }
    } else failedOf(wt, others);
    worktrees.push({ path: wt.path, label: wt.label, isRoot: wt.isRoot, base: wt.base, files });
  });
  if (late) errors.unshift(deadlineNote());
  return { worktrees, budget, unread: unread.sort(), ...(late ? { partial: true } : {}), error: errors.length ? errors.join('; ') : null };
}

/**
 * Old versions by their id, in ONE git call (`cat-file --batch`): Map(oid -> text). Every worktree of
 * a repository keeps its versions in the same store, so one call from the project serves them all.
 * null = too large, or not a file. With a `budget` (readChangeSet's), the call respects the read's
 * one deadline; `error` on the map names a failure, and then no version was read.
 */
function readBlobs(root, oids, { git = runGit, budget = null } = {}) {
  const out = new Map();
  const wanted = Array.from(new Set(oids.filter(Boolean)));
  if (!wanted.length) return out;
  const call = budget ? budgeted(git, budget) : git;
  const r = call(['cat-file', '--batch'], root, { input: wanted.map((o) => `${o}\n`).join(''), raw: true });
  if (!r.ok || !Buffer.isBuffer(r.stdout)) {
    out.error = r.error || 'cat-file returned no bytes';
    return out;
  }
  const buf = r.stdout;
  let pos = 0;
  for (const oid of wanted) {
    const nl = buf.indexOf(0x0a, pos);
    if (nl < 0) { out.set(oid, null); continue; }
    const header = buf.slice(pos, nl).toString('utf8');
    pos = nl + 1;
    const m = /^\S+ (\S+) (\d+)$/.exec(header);
    if (!m) { out.set(oid, null); continue; } // "<object> missing"
    const size = Number(m[2]);
    out.set(oid, m[1] === 'blob' && size <= MAX_FILE_BYTES ? buf.slice(pos, pos + size).toString('utf8') : null);
    pos += size + 1; // the content, then its trailing newline
  }
  return out;
}

/** The working-tree text of a file in a worktree; null when deleted, unreadable or too large. */
function readWorkingFile(wtPath, relPath) {
  try {
    const abs = path.join(wtPath, relPath);
    const st = fs.statSync(abs);
    if (!st.isFile() || st.size > MAX_FILE_BYTES) return null;
    return fs.readFileSync(abs, 'utf8');
  } catch (_e) {
    return null; // absent (deleted in the request) is an answer here, not a failure
  }
}

/**
 * The files on disk of one read, each looked up once: { touchedMs, text, same }, all asked with a
 * worktree and one of its files. The same id under the same path, with the same size on disk, is the
 * same bytes: a checkout can only change the line endings of a stored text, and that changes its
 * size. So such a file is read once however many worktrees hold it; every other one is read itself.
 */
function makeWorkingFiles() {
  const stats = new Map();
  const texts = new Map();
  const statOf = (wt, f) => {
    const abs = path.join(wt.path, f.path);
    if (!stats.has(abs)) {
      let st = null;
      try { st = fs.statSync(abs); } catch (_e) { st = null; /* deleted: an answer, not a failure */ }
      stats.set(abs, st && { size: st.size, touchedMs: Math.max(st.mtimeMs, st.ctimeMs) });
    }
    return stats.get(abs);
  };
  const text = (wt, f) => {
    const st = statOf(wt, f);
    if (!st) return null;
    const key = f.newOid ? `${f.newOid} ${st.size} ${f.path}` : `${wt.path} ${f.path}`;
    if (!texts.has(key)) texts.set(key, readWorkingFile(wt.path, f.path));
    return texts.get(key);
  };
  return {
    /** Last written, max(mtime, ctime); null when it is not there (the caller counts it as touched). */
    touchedMs: (wt, f) => { const st = statOf(wt, f); return st ? st.touchedMs : null; },
    text,
    same: (wtA, a, wtB, b) => {
      const [stA, stB] = [statOf(wtA, a), statOf(wtB, b)];
      if (!stA || !stB) return stA === stB; // both gone, or only one of them
      if (stA.size !== stB.size) return false;
      return (Boolean(a.newOid) && a.newOid === b.newOid) || text(wtA, a) === text(wtB, b);
    },
  };
}

module.exports = {
  readChangeSet, readBlobs, readWorkingFile, makeWorkingFiles, makeBudget, parseWorktrees, parseRawDiff, nameOf,
  EMPTY_TREE, MAX_FILE_BYTES, DEFAULT_DEADLINE_MS, DEADLINE_ERROR,
};
