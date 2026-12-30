#!/usr/bin/env node
'use strict';
/*
 * Check 18, reuse first and easy to change: his personal CLAUDE.md carries what he wants from code
 * in his 2026-12-30 words. It takes the place of the Generalize-First section, which asked for the
 * general design before the first case and never asked to look for what already exists (check 7
 * removes that section).
 *
 * Written BEFORE the check (his rule, 2026-09-10).
 */

const fs = require('fs');
const T = require('./helpers/machine');
const { loadChecks } = require('../lib/runner');

const h = T.makeHarness('plain-reuse');
const { check } = h;
const ID = 'reuse-and-change';
const HEADING = '### Reuse first, easy to change (his words)';
const SECTION = T.SPEC_REUSE_SECTION;
const SENTENCE = "it's important to be able to produce high quality results but not be incapable of changing things after that.";

function load(rel) {
  try { return require(rel); } catch (err) { check(`${rel} loads: ${err.message}`, false); return {}; }
}
const rule = load('../lib/checks/18-reuse-and-change');
const run = (m) => T.byId(T.cli(h, m).lines);
const applyIds = (m, ids) => T.cli(h, m, ['--apply', ids.join(',')]).lines.filter((l) => l.id);

// ---------------------------------------------------------------- the check and its text
{
  const ids = loadChecks().map((c) => c.id);
  check('the check loads, last in file order', ids[ids.length - 1] === ID, ids.join(','));
  check('the section the check adds is word for word the agreed one', rule.SECTION === SECTION);
  check('the recognised sentence is his', rule.SENTENCE === SENTENCE && SECTION.includes(SENTENCE));
  const lines = SECTION.split('\n');
  const reading = lines.findIndex((l) => l.startsWith("- Claude's reading"));
  check("his words first, dated, then Claude's reading marked as Claude's",
    lines[0] === HEADING && reading > 1 && lines.slice(1, reading).every((l) => /^- 2026-12-30: "/.test(l)) && lines.slice(reading + 1).every((l) => l.startsWith('  - ')));
  const text = lines.slice(reading).join('\n');
  check('look for an existing part before writing one', /Before writing[^\n]*search the project/.test(text));
  check('built plainly first; a swap he asked for gets its seam from the start', /Build what was asked/.test(text) && /he said he wants to swap/.test(text));
  check('reshape when a second case or a change arrives, then add', /second real case or a change of direction[^\n]*first reshape/.test(text));
  check('steps every part repeats live in one place', /steps[^\n]*repeat[^\n]*one shared place/.test(text));
  check('replacing means removing the old one in the same job', /deleting the old one in the same job/.test(text));
  check('a clean-up pass before a bigger feature is called finished', /`\/simplify`/.test(text));
  check('short: at most six lines of reading', lines.length - reading - 1 <= 6);
  check('the rule names no project of his', !/chess|twin|whobe/i.test(text));
}

// ---------------------------------------------------------------- machines
check('a machine that carries it: fine', (run(T.makeMachine(h, 'rc-good'))[ID] || {}).ok === true);
{
  // His file as it was on 30 Dec: the old section on top, the other rules in place.
  const before = ['# Global Instructions', '', '## Generalize-First Gate (TRIGGER → RESPONSE — the anti-satisficing rule)', '',
    '**TRIGGER** — a request to add ONE INSTANCE of a category in code.', '**ANTI-SIGNALS:** Interfaces are the default, not a later refactor.', '',
    '## Rules', '', T.SPEC_TESTS_FIRST_SECTION, '', T.SPEC_LOGIC_FIRST_SECTION, '', T.SPEC_JOB_SECTION, '', T.SPEC_HELPERS_SECTION, '', '## Local generative tools', '', 'Installed.', ''].join('\n');
  const m = T.makeMachine(h, 'rc-old-rule');
  T.write(m.claudeMd, before);
  const r = run(m);
  check('the old rule there, the new one missing: both reported, both fixable', [ID, 'global-claude-md'].every((id) => (r[id] || {}).ok === false && r[id].canFix === true), JSON.stringify([r[ID], r['global-claude-md']]));
  const a = applyIds(m, ['global-claude-md', ID]);
  const after = fs.readFileSync(m.claudeMd, 'utf8');
  const expected = `# Global Instructions\n\n## Rules\n\n${T.SPEC_TESTS_FIRST_SECTION}\n\n${T.SPEC_LOGIC_FIRST_SECTION}\n\n${T.SPEC_JOB_SECTION}\n\n${T.SPEC_HELPERS_SECTION}\n\n${SECTION}\n\n## Local generative tools\n\nInstalled.\n`;
  check('one go swaps the old rule for the new one, nothing else changed', a.length === 2 && a.every((l) => l.applied && l.nowOk === true) && after === expected, JSON.stringify(a));
}

h.finish();
