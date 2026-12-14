---
title: "Tada"
seoTitle: "Tada: a macOS menu bar app for AI coding quotas"
description: "Watch 5-hour and weekly quotas for Claude, Codex and Antigravity, plus your prepaid DeepSeek balance, from the macOS menu bar."
status: "Experiment"
order: 4
tags: ["macOS", "Menu bar", "Rust"]
icon: "/images/projects/tada-icon.webp"
preview:
  src: "/images/projects/tada.webp"
  alt: "Three states of the Tada menu in dark mode: folded with four gauges, Claude unfolded with 5-hour and weekly limits, and all details expanded."
links: []
---

Tada is a macOS menu bar app written in Rust with `objc2` and AppKit. It shows remaining 5-hour and weekly quotas for Claude, Codex and Antigravity alongside the prepaid DeepSeek balance used through Pi. It only shows the ones it finds set up on your Mac, so you don't need all four.

## How it reads quotas

Tada runs each tool's own CLI (`claude -p "/usage"`, `codex app-server`, `agy usage --json`) one at a time and calls DeepSeek's balance endpoint through `curl` without using model tokens. It never reads or sends vendor tokens for Claude, Codex or Antigravity, and if a read fails it keeps the last good numbers dimmed with their timestamp.

## Built with agent-swarm

Agents built Tada overnight using [agent-swarm](/notes/agent-swarm/), then made five fixes that afternoon, including finding CLIs installed through a Node version manager. It has 324 passing tests, including acceptance tests locked away from the agents writing the code. The code is private with no download; read [how it was built](/notes/tada/).
