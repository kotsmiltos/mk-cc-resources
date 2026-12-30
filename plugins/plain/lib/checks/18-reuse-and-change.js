'use strict';
/*
 * Check 18: your personal CLAUDE.md (loaded in every session on this machine, every project)
 * carries what you want from code: reuse what is there, and stay able to change direction.
 *
 * Why (2026-12-30): the Generalize-First section asked for the general design before the first
 * case and never asked to look for an existing part. In three of his projects the code showed the
 * gap: one small helper written in 18 files, about 40 parts behind one interface each repeating the
 * same check, a better way added beside the old one. Four fresh sessions, two of them with none of
 * his instructions, said to replace the rule and named the same points. His "do it" the same day.
 * Check 7 removes the old section. His quotes are copied word for word, his typing kept.
 */

const { hisWordsCheck } = require('../his-words-section');

const SENTENCE = "it's important to be able to produce high quality results but not be incapable of changing things after that.";

module.exports = hisWordsCheck({
  id: 'reuse-and-change',
  title: 'Your personal CLAUDE.md carries your reuse-first, easy-to-change rule',
  name: 'Reuse first, easy to change',
  sentence: SENTENCE,
  quotes: [
    `- 2026-12-30: "what i want to achieve is better code archtecture that will promote code reusability and easier pivots so if you know how else to achieve this i'm open but what is more important is that things are not build with the perfect idea from the start so ${SENTENCE} there are patterns for code that make this possible that should be utilized."`,
    "- 2026-12-30: \"claude's code is a lot of the time bloated and has a lot of things that can be adapted to be reused (at least that has been my experience) I do undersatnd that better models might perform better in this but the idea is that we are not recreating the wheel each time.\"",
    "- Claude's reading, for code:",
    "  - Before writing a helper, a check or a part, search the project for one that does the job or nearly does. Use it or extend it; if it is private to another file, move it somewhere shared.",
    "  - Build what was asked, fully and plainly: one job per part, its values in one place. A part gets an interface when there is a reason now: he said he wants to swap it, a second real case exists, a test needs a stand-in, or it keeps an outside service or the engine apart.",
    "  - When a second real case or a change of direction arrives, first reshape the code so it fits, using a known pattern, with the tests still green; then add it. Never bolt it on beside the old way.",
    "  - Parts that share an interface keep the steps they all repeat in one shared place; each part holds only what is different about it.",
    "  - Replacing means moving everything over and deleting the old one in the same job. If that is too big, say what would be left before starting.",
    "  - Before calling a bigger feature finished, run `/simplify` on what changed: repeats, dead code, a file that took on another job.",
  ],
  ruleName: 'your reuse-first rule',
  whenSaid: 'your 30 Dec words',
  whatFineMeans: 'what exists is used first, and the code is reshaped when the idea changes',
  wordsCarried: 'your 30 Dec words',
});
