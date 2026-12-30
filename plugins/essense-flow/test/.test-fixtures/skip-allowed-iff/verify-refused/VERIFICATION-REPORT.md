---
schema_version: 1
skill: verify
phase: verifying
verify:
  items_total: 8
verifier_dispatches_per_round:
  observed: 0
  threshold: 1
rule_allowed_skip: null
---

# VERIFICATION-REPORT — refused fixture (verify-refused)

## Substance

Minimal VERIFICATION-REPORT stand-in for predicate evaluation under
T-1020 + T-1021. items_total == 8 (NOT 0), zero verifier dispatches
against threshold 1, no rule_allowed_skip block — fixture intentionally
satisfies the refused branch of the per_skill_skip_threshold.verify rule.
