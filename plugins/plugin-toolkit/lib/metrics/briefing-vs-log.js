'use strict';
/*
 * Source: briefing-vs-log contradictions — NOT COMPUTABLE until task #8 makes the briefing's
 * Ship/Last/Next lines derived (today they are authored prose regenerated at integration; the
 * audit found them contradicted by the log in 4 of 5 ships). The key is registered so its absence
 * is NAMED on every run instead of forgotten.
 */
module.exports = {
  id: 'briefing-vs-log',
  title: 'steward briefing vs log contradictions (registered; computable after task #8)',
  surface: 'steward',
  keys: ['briefing.has_model', 'briefing.contradictions'],
  run(ctx) {
    return {
      metrics: {
        'briefing.has_model': Boolean(ctx.steward.hasModel),
        'briefing.contradictions': null,
      },
      notes: ['contradictions are computable once #8 derives the briefing lines from status.json + log.md — until then this key is honestly null'],
    };
  },
};
