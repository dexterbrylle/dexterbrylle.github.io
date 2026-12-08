---
title: "agent-swarm"
seoTitle: "agent-swarm: a local control plane for coding agents"
description: "Run Claude Code, Codex, Antigravity, and Pi in parallel, with cross-vendor review and four finish gates."
status: "Experiment"
order: 3
tags: ["CLI", "Agents", "Open source"]
links:
  - label: "Visit agent-swarm.dexterbrylle.com"
    href: "https://agent-swarm.dexterbrylle.com/"
  - label: "View on GitHub"
    href: "https://github.com/dexterbrylle/agent-swarm"
---

agent-swarm coordinates parallel missions across four agent CLIs: Claude Code, Codex, Antigravity, and Pi. Workers run in isolated git worktrees. A reviewer from a different vendor checks each author's work, and every claimed check is rerun on the base and changed trees before it counts.

## Four finish gates

A mission closes only when no worker is still running, every checklist row is resolved, held-out tests pass on a clean merged tree, and every verified claim has replay evidence behind it.

## Local and dependency-free

The `asw` control plane uses only the Python standard library and a SQLite ledger, with no daemon or server. It's MIT licensed, and an offline two-minute demo runs a full mission without using tokens. Read [how it was built](/notes/agent-swarm/).
