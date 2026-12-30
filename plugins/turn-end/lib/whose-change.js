'use strict';
/*
 * whose-change — names who made a change to a file: this window, one of its helpers, another
 * window, or nobody known (docs/logic-map.md H3).
 *
 * Pure. Compared by the path INSIDE the repository, so a helper's copy of a file and the same file
 * after the merge are one file. This window first, then its helpers, then other windows: a file
 * two of them touched is the nearest one's to tell, so it is told rather than lost.
 */

const WHO = Object.freeze({ WINDOW: 'window', HELPER: 'helper', OTHER_WINDOW: 'other-window', UNKNOWN: 'unknown' });

/** One spelling per file: forward slashes, and case-blind where the file system is. */
const relKey = (rel) => {
  const fwd = String(rel).replace(/\\/g, '/');
  return process.platform === 'win32' ? fwd.toLowerCase() : fwd;
};
const keysOf = (rels) => new Set([...rels].map(relKey));

/** Who changed what, prepared once for many files: (rel) -> { who, helper }. */
function whoseChanges({ own = [], jobs = [], others = [] } = {}) {
  const mine = keysOf(own);
  const theirs = keysOf(others);
  const byJob = jobs.map((j) => ({ description: j.description, keys: keysOf(j.changes.map((c) => c.rel)) }));
  return (rel) => {
    const key = relKey(rel);
    if (mine.has(key)) return { who: WHO.WINDOW, helper: null };
    const job = byJob.find((j) => j.keys.has(key));
    if (job) return { who: WHO.HELPER, helper: job.description };
    return { who: theirs.has(key) ? WHO.OTHER_WINDOW : WHO.UNKNOWN, helper: null };
  };
}

/** @returns {{ who: string, helper: string|null }} helper = the job's description, for a helper's change */
const whoseChange = (rel, places) => whoseChanges(places)(rel);

module.exports = { whoseChange, whoseChanges, relKey, WHO };
