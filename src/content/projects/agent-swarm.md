---
title: "agent-swarm"
seoTitle: "agent-swarm: a local tool for coordinating coding agents"
description: "Run AI coding tools side by side with independent review and automatic checks before anything finishes."
status: "Experiment"
order: 3
tags: ["CLI", "Agents", "Open source"]
links:
  - label: "Visit agent-swarm.dexterbrylle.com"
    href: "https://agent-swarm.dexterbrylle.com/"
  - label: "View on GitHub"
    href: "https://github.com/dexterbrylle/agent-swarm"
---

agent-swarm lets AI coding assistants work side by side without marking their own homework. It supports Claude Code, Codex, Antigravity, and Pi. Each assistant works in its own isolated copy of the code, a config file assigns which model handles each role, and a different AI model reviews the work before anything gets merged. It works with a single tool like Claude Code, and adding a second tool turns on cross-model review.

## Automatic finish checks

A task closes only when four checks pass. Every worker must finish running, every item on the starting checklist must have a clear result, hidden tests that the coders never saw must pass on a clean copy of the code, and any passing test or lint claim must be re-run before and after the change.

## Simple local setup

The tool runs locally using standard Python and a local database, with no background server or extra dependencies. More than 700 automated tests check its core rules, and you can run a two-minute offline demo without spending AI credits. It is open source under the MIT license. Read [how it was built](/notes/agent-swarm/).
