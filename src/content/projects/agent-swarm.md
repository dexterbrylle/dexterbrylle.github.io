---
title: "agent-swarm"
seoTitle: "agent-swarm: a local tool for coordinating coding agents"
description: "Run coding agents in parallel on one repository, with separate Git worktrees and four checks before a task closes."
status: "Experiment"
order: 3
tags: ["CLI", "Agents", "Open source"]
icon: "/images/projects/agent-swarm-icon.webp"
preview:
  src: "/images/projects/agent-swarm.webp"
  alt: "A folded bee between streams of colored dots above the words 'agent-swarm. One repo. Multiple agents.'"
links:
  - label: "Visit agent-swarm.dexterbrylle.com"
    href: "https://agent-swarm.dexterbrylle.com/"
  - label: "View on GitHub"
    href: "https://github.com/dexterbrylle/agent-swarm"
---

I built agent-swarm to coordinate Claude Code, Codex, Antigravity, and Pi from the terminal. Each agent that edits code gets its own branch and Git worktree. You can start with one tool or bring in a second provider to review the changes.

## How it checks a fix

For a bug fix, agent-swarm runs the same test twice. It needs to fail on the original code and pass on the worker's branch. That way, a test that was already passing can't count as evidence of a fix.

After you merge the changes, `asw finish` checks that all workers have stopped, the checklist is complete, the locked tests pass on a clean copy, and every verified claim has evidence.

## Try it locally

The CLI uses Python's standard library and stores mission history in SQLite. The [offline demo](https://agent-swarm.dexterbrylle.com/#install) runs with scripted workers, so you can try it without spending AI credits.

The project is open source under the MIT license. Read [how I built it](/notes/agent-swarm/).
