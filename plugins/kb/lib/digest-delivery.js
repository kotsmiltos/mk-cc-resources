'use strict';
/*
 * digest-delivery.js — HOW MUCH of the session digest one prompt carries. Pure: no disk, no clock.
 *
 * WHY: the session writes the digest itself, so its text is already in the conversation. Re-sending
 * it whole on every change bought second copies: 395 in 10 sessions of two projects (22–30 Dec
 * 2026), 377 of them on helper reports. The one time the conversation does NOT hold it is after a
 * start or a compaction — kb-session-start clears the remembered hash then, so `shownHash` is null
 * and the digest goes out whole once, to whoever speaks first (in an unattended run that is a
 * helper's report).
 */

const DELIVERY = Object.freeze({ FULL: 'full', CHANGED: 'changed', NONE: 'none' });

/*
 * What a speaker gets when the digest changed after this session was shown it. The owner's prompt
 * carries one line, because another window on the project may have written the change. A helper's
 * report carries nothing, and the caller leaves the remembered hash alone, so the owner is still told.
 * A new speaker is one row; an unlisted one gets nothing.
 */
const WHEN_CHANGED = Object.freeze({ owner: DELIVERY.CHANGED, peer: DELIVERY.NONE });

/** @param {{hasSession: boolean, shownHash: ?string, currentHash: string, origin: string}} facts */
function decide({ hasSession, shownHash, currentHash, origin }) {
  if (!hasSession || !shownHash) return DELIVERY.FULL; // never suppress on a missing signal
  if (shownHash === currentHash) return DELIVERY.NONE;
  return WHEN_CHANGED[origin] || DELIVERY.NONE;
}

module.exports = { decide, DELIVERY, WHEN_CHANGED };
