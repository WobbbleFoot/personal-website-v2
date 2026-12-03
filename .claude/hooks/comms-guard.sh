#!/usr/bin/env bash
# PreToolUse guard for non-Master agents (leads, Chat).
# Enforces: talk only to Master (or your own subagents); never drive other panes via Herdr.
# Exit 2 = block the tool call; stderr is shown to the agent.
set -euo pipefail

input="$(cat)"
tool="$(jq -r '.tool_name // empty' <<<"$input")"

# Message addresses are prefixed pw- because Claude session names are machine-wide and
# project-hercules has its own master. Bare role names are blocked too: they could hit Hercules.
PEERS='^(pw-)?(ui-lead|dev-lead|research-lead|chat)$|^master$'

case "$tool" in
  SendMessage)
    to="$(jq -r '.tool_input.to // empty' <<<"$input")"
    # Strip an optional " [ref]" suffix that ListAgents may print.
    name="${to%% \[*}"
    if [[ "$name" =~ $PEERS ]]; then
      echo "comms-guard: blocked SendMessage to '$to'. Leads and Chat may message only 'pw-master' or their own subagents. Route this through pw-master." >&2
      exit 2
    fi
    ;;
  Bash)
    cmd="$(jq -r '.tool_input.command // empty' <<<"$input")"
    if grep -Eq 'herdr[[:space:]]+(agent[[:space:]]+(prompt|send-keys|start)|pane[[:space:]]+(run|send-keys|split))' <<<"$cmd"; then
      echo "comms-guard: only Master drives other Herdr panes/agents. Read-only herdr commands (list/get/read) are fine." >&2
      exit 2
    fi
    ;;
esac
exit 0
