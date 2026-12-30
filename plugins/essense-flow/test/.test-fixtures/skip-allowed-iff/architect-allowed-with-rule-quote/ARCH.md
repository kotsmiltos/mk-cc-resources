---
schema_version: 1
skill: architect
phase: decomposing
decomposition:
  modules: [M1]
  scope: condensed
sub_architect_dispatches:
  observed: 0
  threshold: 1
rule_allowed_skip:
  skill: architect
  rule_quote: 'modules.length == 1 AND scope == condensed AND user-prior-ratification cited'
  citation_source: D-Sprint10-5
---

# ARCH — allowed fixture (architect-allowed-with-rule-quote)

## Substance

Minimal ARCH stand-in for the allow branch of the per_skill_skip_threshold
rule. modules.length == 1, scope == condensed, sub_architect.observed == 0
against threshold 1, and a rule_allowed_skip block carrying rule_quote +
citation_source D-Sprint10-5 — fixture intentionally satisfies the
allowed-skip-with-rule-quote branch (Skip-IFF substance present, citation
sourced from closed decision).
