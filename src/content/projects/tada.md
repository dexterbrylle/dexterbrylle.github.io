---
title: "Tada"
seoTitle: "Tada: a macOS menu bar app for AI coding limits"
description: "Check 5-hour and weekly usage limits for Claude, Codex, and Antigravity, plus your prepaid DeepSeek balance, from the macOS menu bar."
status: "Experiment"
order: 4
tags: ["macOS", "Menu bar", "Rust"]
icon: "/images/projects/tada-icon.webp"
preview:
  src: "/images/projects/tada.webp"
  alt: "Three states of the Tada menu in dark mode: folded with four gauges, Claude unfolded with 5-hour and weekly limits, and all details expanded."
links: []
---

Tada is a lightweight macOS menu bar app built in Rust. It shows how much usage you have left for Claude, Codex, and Antigravity, along with your prepaid DeepSeek balance. It only shows the tools it finds installed on your Mac, so you do not need all four.

## How it checks usage

Tada runs each tool's built-in usage check one at a time, and fetches your DeepSeek balance directly without spending AI credits. It never reads or transmits your Claude, Codex, or Antigravity login credentials. If a check fails, it keeps the last good numbers dimmed with their timestamp.

## Built with agent-swarm

AI agents built Tada overnight using [agent-swarm](/notes/agent-swarm/), followed by a short afternoon pass to fix a few setup edge cases. More than 300 tests back the app, including hidden acceptance tests that the coding agents could not see. The source code is private with no public download. Read [how it was built](/notes/tada/).
