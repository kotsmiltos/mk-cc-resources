---
schema_version: 1
skill: verify
phase: verifying
verify:
  items_total: 8
verifier_dispatches_per_round:
  observed: 0
  threshold: 1
rule_allowed_skip:
  skill: verify
  rule_quote: 'rule-allowed-substance-quote cited (per skill-substance/verify.md DD-2 verifier-dispatch Skip-IFF rule)'
  citation_source: D-Sprint10-5
---

# VERIFICATION-REPORT — allowed fixture (verify-allowed-with-rule-quote)

## Substance

Minimal VERIFICATION-REPORT stand-in exercising the OR branch of
per_skill_skip_threshold.verify.skip_iff_substance. items_total == 8
(deliberately non-zero — exercises the rule-quote OR-branch rather than
the zero-items short-circuit), zero verifier dispatches against threshold
1, but rule_allowed_skip block present with rule_quote + citation_source
D-Sprint10-5.
