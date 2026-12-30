'use strict';
/*
 * test-patterns/git-run.js — the one way this plugin asks git a read-only question: one call
 * (runGit), or many side by side (runGitAll). Never a write, never a throw: a call that failed, ran
 * out of time or could not start is a result with an `error`.
 *
 * WHY SIDE BY SIDE (measured 2026-12-30): a git process costs about 27 ms on Windows whatever it is
 * asked, and listing the untracked files of one Unity worktree 50-600 ms, depending on what the disk
 * has in memory. Asked one after another, 47 worktrees took 6 s warm and 17.5 s cold; 16 at a time,
 * about 1 s.
 *
 * WHY A CHILD PROCESS. A duty answers synchronously (lib/runner.js is pure and has no event loop to
 * wait on), and Node can only wait for several processes with an event loop. So runGitAll hands the
 * list to this same file run as a child, which has one, and waits for that. The child holds the time
 * limit; the parent's own limit (GRACE_MS later) only catches a child that hangs.
 */

const os = require('os');
const { spawn, spawnSync } = require('child_process');

const GIT_TIMEOUT_MS = 10000;
const GRACE_MS = 2000;
const MAX_BUFFER_BYTES = 256 * 1024 * 1024;
const DEADLINE_ERROR = 'deadline';
// Measured on two repositories (47 and 29 worktrees): 8 at a time took 1.3 s and 0.65 s, 16 took
// 0.9 s and 0.46 s, 32 no less. Never more than the machine has cores: he works while this runs.
const MAX_SIDE_BY_SIDE = 16;
// Never quote paths (a non-ASCII test name must come back as itself), and never take the
// optional index lock: `git diff` may otherwise refresh the index while the session's own git
// command is running — this reader must not be able to collide with it.
const GIT_FLAGS = ['--no-optional-locks', '-c', 'core.quotepath=false'];

const exitError = (args, code, stderr) => `git ${args[0]} exited ${code}: ${String(stderr || '').trim().split('\n').pop() || ''}`;

/** Run git read-only in `cwd`. { ok, stdout (string|Buffer), stderr, error } — never throws. */
function runGit(args, cwd, { input, raw, timeoutMs } = {}) {
  try {
    // Raw output stays a Buffer (cat-file sizes are BYTES); the input is always handed over as
    // bytes, because spawnSync would otherwise encode it with the OUTPUT encoding.
    const opts = { cwd, windowsHide: true, timeout: timeoutMs || GIT_TIMEOUT_MS, maxBuffer: MAX_BUFFER_BYTES };
    if (input !== undefined) opts.input = Buffer.from(String(input), 'utf8');
    if (!raw) opts.encoding = 'utf8';
    const r = spawnSync('git', [...GIT_FLAGS, ...args], opts);
    if (r.error) return { ok: false, stdout: raw ? Buffer.alloc(0) : '', stderr: '', error: r.error.message };
    const stderr = raw ? String(r.stderr || '') : (r.stderr || '');
    return { ok: r.status === 0, stdout: r.stdout, stderr, error: r.status === 0 ? null : exitError(args, r.status, stderr) };
  } catch (err) {
    return { ok: false, stdout: '', stderr: '', error: err.message };
  }
}

const refused = (error, deadline = false) => ({ ok: false, stdout: '', stderr: '', error, ...(deadline ? { deadline: true } : {}) });

/**
 * Many read-only calls, side by side: jobs [{ args, cwd }] -> results in the same order, each shaped
 * like runGit's (text). What has no answer after `timeoutMs` says so: { ok: false, deadline: true }.
 */
function runGitAll(jobs, { timeoutMs = GIT_TIMEOUT_MS } = {}) {
  if (!jobs.length) return [];
  const allRefused = (error, deadline) => jobs.map(() => refused(error, deadline));
  try {
    const r = spawnSync(process.execPath, [__filename], {
      input: JSON.stringify({ jobs: jobs.map(({ args, cwd }) => ({ args, cwd })), timeoutMs }),
      encoding: 'utf8', windowsHide: true, timeout: timeoutMs + GRACE_MS, maxBuffer: MAX_BUFFER_BYTES,
    });
    if (r.error) return r.error.code === 'ETIMEDOUT' ? allRefused(DEADLINE_ERROR, true) : allRefused(r.error.message);
    if (r.status !== 0) return allRefused(`the git reader exited ${r.status}: ${String(r.stderr).trim().split('\n').pop()}`);
    const results = JSON.parse(r.stdout);
    return Array.isArray(results) && results.length === jobs.length ? results : allRefused('the git reader gave no usable answer');
  } catch (err) {
    return allRefused(err.message);
  }
}

// ---------------------------------------------------------------- the child: the same calls, with an event loop

/** One call as a promise; `live` holds the running processes so the time limit can end them. */
function start({ args, cwd }, live) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn('git', [...GIT_FLAGS, ...args], { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (err) {
      resolve(refused(err.message));
      return;
    }
    live.add(child);
    const out = [];
    const errs = [];
    child.stdout.on('data', (d) => out.push(d));
    child.stderr.on('data', (d) => errs.push(d));
    child.on('error', (err) => { live.delete(child); resolve(refused(err.message)); });
    child.on('close', (code) => {
      live.delete(child);
      // Joined before decoding: a character may be split across two chunks.
      const stderr = Buffer.concat(errs).toString('utf8');
      resolve({ ok: code === 0, stdout: Buffer.concat(out).toString('utf8'), stderr, error: code === 0 ? null : exitError(args, code, stderr) });
    });
  });
}

function serve(text) {
  const { jobs, timeoutMs } = JSON.parse(text);
  const results = jobs.map(() => refused(DEADLINE_ERROR, true)); // until its own answer replaces it
  const live = new Set();
  let next = 0;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    for (const child of live) child.kill();
    process.stdout.write(JSON.stringify(results), () => process.exit(0));
  };
  const lane = async () => {
    while (!over && next < jobs.length) {
      const i = next++;
      const answer = await start(jobs[i], live);
      if (!over) results[i] = answer;
    }
  };
  setTimeout(finish, timeoutMs);
  const lanes = Math.max(1, Math.min(MAX_SIDE_BY_SIDE, os.cpus().length || 1, jobs.length));
  Promise.all(Array.from({ length: lanes }, lane)).then(finish);
}

if (require.main === module) {
  const chunks = [];
  process.stdin.on('data', (d) => chunks.push(d));
  process.stdin.on('end', () => serve(Buffer.concat(chunks).toString('utf8')));
}

module.exports = { runGit, runGitAll, GIT_TIMEOUT_MS, DEADLINE_ERROR };
