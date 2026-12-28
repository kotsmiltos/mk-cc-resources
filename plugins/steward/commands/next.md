---
description: Start the waiting tasks from the project model right now, side by side where they can be, while you watch — small steps, tests, named checks, outcomes logged.
---

Take every task in `.steward/tasks.md` that waits for nothing (or only `$ARGUMENTS` if the owner named one)
and execute them side by side, a helper each, tasks on the same place as one job; an older list that
does not say what its tasks wait for is sorted first. Each follows the steward skill's executor discipline: small step → fast test suite (+ coupling/extensibility
gates where wired) → show the result and the named check that proves it. One build pass + at most
one review pass; unresolved → park via the steward, never loop. Append the outcome to
`.steward/log.md` and dispatch the `steward` agent to reconcile if state/parts changed materially.
