# reuse-gate — plugin notes

Reuse-first reminder at the moment code is written (hooks-only plugin).

## Layout

```
.claude-plugin/plugin.json
hooks/
  hooks.json            # PreToolUse (Write|Edit|MultiEdit|NotebookEdit) registration
  scripts/reuse-gate.js # once/user-message (dedupe on prompt_id) on first SOURCE write — injects
                        #   reminder via hookSpecificOutput.additionalContext (check
                        #   codebase/glossary + packages before writing new). Never blocks;
                        #   opt-in OFF; fail-open; no permissionDecision
tests/reuse-gate.test.js
```
