---
schema_version: 1
skill: review
phase: reviewing
sprint:
  task_count: 10
review_lens_dispatches_per_round:
  lenses_dispatched: []
  observed: 0
  threshold: 6
rule_allowed_skip: null
---

# QA-REPORT — refused fixture (review-refused)

## Substance

Minimal QA-REPORT stand-in for predicate evaluation under T-1020 + T-1021.
Sprint task_count == 10 (> 2), zero review lenses dispatched against
threshold 6, no rule_allowed_skip block — fixture intentionally satisfies
the refused branch of the per_skill_skip_threshold.review rule.
