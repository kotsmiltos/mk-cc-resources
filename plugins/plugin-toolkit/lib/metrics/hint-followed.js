'use strict';
/*
 * Source: were <kb-hints> followed? Per real prompt carrying hints: strict = a kb_read of a hinted
 * id before the next owner prompt; loose = any kb tool call in that span. Audit-2 §d, reproduced
 * (baseline mk-cc whole-life: 30 hinted → 3 strict / 5 loose; fleet 7% / 16%).
 */
const { round } = require('./stats');
const { realPrompts, injectionsIn, kbCallsIn, kbReadIdsOf } = require('./transcripts');

module.exports = {
  id: 'hint-followed',
  title: 'kb-hints followed (transcript archaeology, the audit method)',
  surface: 'transcripts',
  keys: ['hints.prompts_with_hints', 'hints.followed_strict', 'hints.followed_loose', 'hints.strict_pct', 'hints.loose_pct'],
  run(ctx) {
    const w = { since: ctx.since, until: ctx.until };
    const prompts = realPrompts(ctx.transcripts.sessions, ctx.since, ctx.until);
    const hinted = prompts.filter((p) => p.kbHintIds.size > 0 || injectionsIn(p, w).some((i) => i.family === 'kb-hints'));
    const strict = hinted.filter((p) => { const read = kbReadIdsOf(p, w); return [...p.kbHintIds].some((id) => read.has(id)); }).length;
    const loose = hinted.filter((p) => kbCallsIn(p, w).length > 0).length;
    const n = hinted.length;
    return {
      metrics: {
        'hints.prompts_with_hints': n,
        'hints.followed_strict': strict,
        'hints.followed_loose': loose,
        'hints.strict_pct': n ? round((100 * strict) / n) : null,
        'hints.loose_pct': n ? round((100 * loose) / n) : null,
      },
      notes: n ? [] : ['no prompt in the window carried kb-hints'],
    };
  },
};
