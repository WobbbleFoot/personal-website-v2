#!/usr/bin/env bash
# PreToolUse guard: LOG.md is append-only and Master-only.
# Wired into every non-Master agent that has write tools (ui-lead, dev-lead, ui-worker, dev-worker).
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
    if grep -q 'LOG\.md' <<<"$cmd" && grep -Eq '(>|tee|sed[[:space:]]+-i|perl[[:space:]]+-[a-z]*i|truncate|[[:space:]](rm|mv|cp)[[:space:]]|git[[:space:]]+(checkout|restore|rm))' <<<"$cmd"; then
      echo "$msg" >&2; exit 2
    fi
    ;;
esac
exit 0
