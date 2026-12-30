'use strict';
/*
 * Check 7: your personal CLAUDE.md (loaded in every session on this machine) does not offer the
 * retired `++` / `@thorough`, and no longer has the retired Generalize-First section (his 2026-12-30
 * words took its place: check 18). Also: once caveman is off, it no longer says caveman mode is on.
 *
 * The fix is a list of anchored text edits (the ones used on 2026-09-23). Each edit applies only
 * where its exact anchor is present, and each one that applies is listed word for word in `fix`
 * (what he approves) and in `guidance` (what he would do by hand), so both describe exactly what
 * --apply does. A fix is offered only when the edited text clears the ++ and Generalize-First
 * problems; a caveman line worded differently is reported on its own and never blocks the rest.
 */

const { readText, shownPath } = require('../env');
const { userSettings, enabledIn } = require('../settings');
const { CAVEMAN_KEY } = require('./03-caveman-off');
const { headingsOf } = require('../his-words-section');

const RETIRED_RX = /@thorough\b|`\+\+`/;
const GENERALIZE_HEADING_RX = /^#+ .*generali[sz]e-first/im;
const CAVEMAN_LINE_RX = /^caveman mode\b/im;

const EDITS = [
  { kind: 'dropSection', heading: GENERALIZE_HEADING_RX },
  { kind: 'dropLine', startsWith: '**Thorough-mode augment (`++` / `@thorough`):**' },
  { kind: 'replace', from: 'Keyword triggers (`++`/`@thorough`, `@ship`,', to: 'Keyword triggers (`@ship`,' },
];
const CAVEMAN_EDITS = [
  { kind: 'dropLine', startsWith: 'Caveman mode — rules injected every session' },
  { kind: 'dropLine', startsWith: '### Tone', onlyIfEmptySection: true },
];

function lineIndex(lines, e) {
  return lines.findIndex((l) => l.startsWith(e.startsWith));
}

/**
 * The lines under a heading, up to the next heading of ANY level, or null. Not the whole outline
 * section: a rule he keeps under a smaller heading right after it must never go with it.
 */
function sectionOf(lines, rx) {
  const heads = headingsOf(lines);
  const at = heads.find((hd) => rx.test(hd.text));
  if (!at) return null;
  const next = heads.find((hd) => hd.index > at.index);
  return { start: at.index, end: next ? next.index : lines.length };
}

/** Would this edit change `text`? (The heading drop depends on the text at that moment.) */
function applyEdit(text, e) {
  if (e.kind === 'replace') return text.includes(e.from) ? text.split(e.from).join(e.to) : text;
  const lines = text.split('\n');
  if (e.kind === 'dropSection') {
    const s = sectionOf(lines, e.heading);
    if (s) lines.splice(s.start, s.end - s.start);
    return lines.join('\n');
  }
  const i = lineIndex(lines, e);
  if (i < 0) return text;
  // dropLine. A heading goes only when nothing but blank lines remain before the next heading.
  if (e.onlyIfEmptySection) {
    const next = lines.slice(i + 1).findIndex((l) => /^#/.test(l));
    const body = lines.slice(i + 1, next < 0 ? lines.length : i + 1 + next);
    if (body.some((l) => l.trim())) return text;
  }
  lines.splice(i, lines[i + 1] === '' ? 2 : 1);
  return lines.join('\n');
}

/** The exact change an edit makes, in words he can follow by hand. */
function describe(e, text) {
  if (e.kind === 'replace') return `change "${e.from}" to "${e.to}"`;
  const lines = text.split('\n');
  if (e.kind === 'dropSection') {
    const s = sectionOf(lines, e.heading);
    return `delete the section "${lines[s.start]}" (${s.end - s.start} lines)`;
  }
  const line = lines[lineIndex(lines, e)] || e.startsWith;
  return `delete the line "${line}"`;
}

/** Apply edits in order; return the final text and the description of each edit that changed it. */
function applyAll(text, edits) {
  const steps = [];
  let t = text;
  for (const e of edits) {
    const next = applyEdit(t, e);
    if (next !== t) steps.push(describe(e, t));
    t = next;
  }
  return { text: t, steps };
}

function problemsIn(text, cavemanOff) {
  const out = [];
  if (RETIRED_RX.test(text)) out.push('it still offers the retired ++ / @thorough');
  if (GENERALIZE_HEADING_RX.test(text)) out.push('it still has the retired Generalize-First section');
  if (cavemanOff && CAVEMAN_LINE_RX.test(text)) out.push('it still says caveman mode is on');
  return out;
}

function inspect(env) {
  const file = env.paths.globalClaudeMd;
  const raw = readText(file);
  if (raw === null) return { file, exists: false };
  const text = raw.replace(/\r\n/g, '\n');
  const cavemanOff = enabledIn(userSettings(env), CAVEMAN_KEY) !== true;
  const problems = problemsIn(text, cavemanOff);
  const result = applyAll(text, cavemanOff ? [...EDITS, ...CAVEMAN_EDITS] : EDITS);
  // Fixable when the edits clear the ++ / Generalize-First problems; the caveman line alone
  // never blocks them (a differently worded one stays a reported problem with its own step).
  const fixable = problems.length > 0 && result.steps.length > 0 && problemsIn(result.text, false).length === 0;
  const leftover = fixable ? problemsIn(result.text, cavemanOff) : problems;
  return { file, exists: true, problems, fixed: fixable ? result.text : null, steps: fixable ? result.steps : [], leftover };
}

/** Manual steps for problems no anchored edit covers. */
function manualSteps(leftover) {
  const out = [];
  if (leftover.some((p) => p.includes('++'))) out.push('remove every line that offers `++` or @thorough');
  if (leftover.some((p) => p.includes('Generalize-First'))) out.push('delete the Generalize-First section');
  if (leftover.some((p) => p.includes('caveman'))) out.push('delete the line that says caveman mode is on');
  return out;
}

module.exports = {
  id: 'global-claude-md',
  title: 'Your personal CLAUDE.md matches the plain setup',

  run(env) {
    const r = inspect(env);
    if (!r.exists) return { ok: true, found: 'no personal CLAUDE.md on this machine', canFix: false, fix: null, guidance: null };
    if (!r.problems.length) return { ok: true, found: 'offers no ++, and the retired Generalize-First section is gone', canFix: false, fix: null, guidance: null };
    const byHand = [...r.steps, ...manualSteps(r.leftover)];
    return {
      ok: false,
      found: r.problems.join('; '),
      canFix: Boolean(r.fixed),
      fix: r.fixed ? `in your personal CLAUDE.md: ${r.steps.join('; ')}${r.leftover.length ? ` (still for you after that: ${manualSteps(r.leftover).join('; ')})` : ''}` : null,
      guidance: `In your personal CLAUDE.md (${shownPath(r.file, env)}): ${byHand.join('; ')}.`,
    };
  },

  apply(env, editor) {
    const r = inspect(env);
    if (!r.fixed) throw new Error('no safe edit: the file is worded differently from what the fix expects');
    editor.writeText(r.file, r.fixed);
  },
};

// Exposed for the tests: the edit engine and the predicate, over plain text.
module.exports.applyEdit = applyEdit;
module.exports.problemsIn = problemsIn;
module.exports.EDITS = EDITS;
