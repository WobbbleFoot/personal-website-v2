# Handoffs

One file per writing agent: `master.md`, `ui-lead.md`, `dev-lead.md`. Master keeps the files for
Research and Chat. Overwrite the file (it is a snapshot, not a log; history lives in LOG.md):

```
# <agent> handoff · <YYYY-MM-DD HH:MM UTC>
Phase: P<n> · Branch: <branch> @ <sha>
In flight: <task ids + one line each>
Workers out: <branch names, status>
Next step: <the very next action>
Watch out: <gotchas, half-done things>
```
