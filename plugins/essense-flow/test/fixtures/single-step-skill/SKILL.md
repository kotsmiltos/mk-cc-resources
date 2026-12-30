---
name: single-step-skill
description: Single-step skill fixture for T-979 AC-3 boundary test (D-Rd12-10).
version: 1.0.0
schema_version: 1
ordered_steps:
  - only-step
---
# single-step-skill (T-979 AC-3 fixture)

## only-step

Single-step skill terminal anchor; advances via `--next-step skill-complete`.
The cursor is seeded at `step_index=0` (legacy 0-based schema), and the
sole permitted next step is the `skill-complete` sentinel, which deletes
the cursor file per cli-spec.md §1.4 + S7 D-3 Addendum.
