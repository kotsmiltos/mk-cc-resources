#!/usr/bin/env node
'use strict';
/*
 * Tests for HOW MUCH of the session digest each prompt carries (lib/digest-delivery.js + kb-pull).
 * No framework, repo convention. Run: node tests/kb-digest-delivery.test.js
 *
 * WHY (measured 2026-12-30, two projects since 22 Dec): the digest was re-sent whole whenever its
 * bytes changed. The session itself writes it, so every write bought a second copy of text already
 * in the conversation: 395 full copies in 10 sessions, 377 of them on helper reports, 115 in one
 * session. The rule tested here: whole once per start and once per compaction; in between, one
 * line to the owner when it changed, and nothing on a helper's report.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, '..', 'hooks', 'scripts', 'kb-pull.js');
const SESSION_HOOK = path.join(__dirname, '..', 'hooks', 'scripts', 'kb-session-start.js');
const HANDBACK = require('./fixtures/handback-fixture.json');

let failures = 0;
let total = 0;
function check(name, cond) {
  total += 1;
  if (cond) console.log(`ok - ${name}`);
  else { failures += 1; console.error(`FAIL - ${name}`); }
}

const STATE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-digest-delivery-state-'));
const ENV = { ...process.env, KB_PULL_STATE_DIR: STATE_DIR };
const QUIET = 'ok lets continue with the next task on the list';
const ONE_LINE_MAX_BYTES = 300;

const digestPath = (root) => path.join(root, '.claude', 'kb', 'session-digest.md');
const writeDigest = (root, body) => fs.writeFileSync(digestPath(root), `# Now\n- ${body}\n`);

function project() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kb-digest-delivery-'));
  fs.mkdirSync(path.join(root, '.claude', 'kb', 'extracted'), { recursive: true });
  writeDigest(root, 'BODY_ONE');
  return root;
}
function say(root, session, prompt, channel = 'digest') {
  const args = channel ? [HOOK, `--channel=${channel}`] : [HOOK];
  const r = spawnSync('node', args, { cwd: root, input: JSON.stringify({ cwd: root, prompt, session_id: session }), encoding: 'utf8', timeout: 15000, env: ENV });
  return r.stdout;
}
function sessionStart(root, session, source) {
  spawnSync('node', [SESSION_HOOK], { cwd: root, input: JSON.stringify({ cwd: root, source, session_id: session }), encoding: 'utf8', timeout: 15000, env: ENV });
}
const isChangedLine = (out) => /<session-digest>\(changed since /.test(out) && Buffer.byteLength(out) < ONE_LINE_MAX_BYTES;

// ---- pure: the decision ----

{
  let decide = null;
  let DELIVERY = {};
  try { ({ decide, DELIVERY } = require('../lib/digest-delivery')); } catch (_e) { /* the checks below fail and say so */ }
  const d = (o) => (decide ? decide(o) : 'module missing');
  const base = { hasSession: true, shownHash: 'h1', currentHash: 'h1', origin: 'owner' };
  check('never shown → whole, to the owner', d({ ...base, shownHash: null }) === DELIVERY.FULL);
  check('never shown → whole, on a helper report', d({ ...base, shownHash: null, origin: 'peer' }) === DELIVERY.FULL);
  check('no session id → whole (never suppress on a missing signal)', d({ ...base, hasSession: false }) === DELIVERY.FULL);
  check('shown and unchanged → nothing, whoever speaks', d(base) === DELIVERY.NONE && d({ ...base, origin: 'peer' }) === DELIVERY.NONE);
  check('shown and changed → one line to the owner', d({ ...base, currentHash: 'h2' }) === DELIVERY.CHANGED);
  check('shown and changed → nothing on a helper report', d({ ...base, currentHash: 'h2', origin: 'peer' }) === DELIVERY.NONE);
  check('an unknown speaker gets nothing more once it was shown', d({ ...base, currentHash: 'h2', origin: 'someone-new' }) === DELIVERY.NONE);
}

// ---- e2e: a long sitting with helpers ----

for (const channel of ['digest', null]) {
  const label = channel ? 'digest channel' : 'combined registration';
  const root = project();
  const first = say(root, 'long', QUIET, channel);
  check(`${label}: the first prompt carries it whole`, first.includes('BODY_ONE'));
  let onReports = '';
  for (const n of ['TWO', 'THREE', 'FOUR']) { writeDigest(root, `BODY_${n}`); onReports += say(root, 'long', HANDBACK.hookPrompt, channel); }
  check(`${label}: three rewrites and three helper reports add nothing`, onReports === '');
  const told = say(root, 'long', QUIET, channel);
  check(`${label}: the owner's next prompt gets one line saying it changed`, isChangedLine(told) && !told.includes('BODY_FOUR'));
  check(`${label}: that line names the file, so it can be read`, told.includes('.claude/kb/session-digest.md'));
  check(`${label}: told once — the following prompt gets nothing`, say(root, 'long', QUIET, channel) === '');
}

// ---- e2e: an unattended run keeps its memory across a compaction ----

{
  const root = project();
  say(root, 'away', QUIET);
  writeDigest(root, 'BODY_LATEST');
  sessionStart(root, 'away', 'compact');
  const after = say(root, 'away', HANDBACK.hookPrompt);
  check('after a compaction the next prompt, a helper report included, carries the latest digest whole', after.includes('BODY_LATEST'));
  check('and only once', say(root, 'away', HANDBACK.hookPrompt) === '' && say(root, 'away', QUIET) === '');
}

console.log(`\n${total - failures}/${total} checks passed`);
if (failures) process.exit(1);
