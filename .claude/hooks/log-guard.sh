#!/usr/bin/env bash
# PreToolUse guard: LOG.md is append-only and Master-only.
# Wired into every non-Master agent that has write tools (ui-lead, dev-lead, ui-worker, dev-worker).
# Blocks real writes to LOG.md; reads such as `tail -40 LOG.md 2>/dev/null` stay allowed.
# Exit 2 = block; stderr is shown to the agent.
set -euo pipefail

input="$(cat)"
tool="$(jq -r '.tool_name // empty' <<<"$input")"
msg="log-guard: LOG.md is read-only for you. Only Master writes it. Put the decision or event in your REPORT to Master instead."

case "$tool" in
  Write|Edit|MultiEdit|NotebookEdit)
    path="$(jq -r '.tool_input.file_path // .tool_input.notebook_path // empty' <<<"$input")"
    if [[ "$(basename -- "$path")" == "LOG.md" ]]; then echo "$msg" >&2; exit 2; fi
    ;;
  Bash)
    cmd="$(jq -r '.tool_input.command // empty' <<<"$input")"
    grep -q 'LOG\.md' <<<"$cmd" || exit 0
    # A redirect whose target is LOG.md (>, >>, >|, with or without a path).
    if grep -Eq '>[>|]?[[:space:]]*[^[:space:];&|<>]*LOG\.md' <<<"$cmd"; then echo "$msg" >&2; exit 2; fi
    # Check each command segment that names LOG.md for a writing command.
    while IFS= read -r seg; do
      grep -q 'LOG\.md' <<<"$seg" || continue
      if grep -Eq '(^|[[:space:]])tee([[:space:]]|$)' <<<"$seg" \
        || grep -Eq '^[[:space:]]*(sudo[[:space:]]+)?(sed|perl)[[:space:]](.*[[:space:]])?-[a-zA-Z]*i' <<<"$seg" \
        || grep -Eq '^[[:space:]]*(sudo[[:space:]]+)?(truncate|rm|mv|cp|dd|install|ln|chmod)([[:space:]]|$)' <<<"$seg" \
        || grep -Eq '^[[:space:]]*git[[:space:]]+(checkout|restore|rm|mv|reset)([[:space:]]|$)' <<<"$seg"; then
        echo "$msg" >&2; exit 2
      fi
    done < <(sed -E 's/(&&|\|\||;|\|)/\n/g' <<<"$cmd")
    ;;
esac
exit 0
