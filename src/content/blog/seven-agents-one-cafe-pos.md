---
title: "Seven agents, four subscriptions, one café register"
seoTitle: "Running seven AI coding agents in Herdr to build a café POS in two days"
description: "How I used Herdr, one orchestrator and six worker agents on Claude Code, Codex, Pi and Antigravity to build a point-of-sale app for my cousin's café, and what the quotas did to the plan."
pubDate: 2026-12-02
tags: ["ai", "tools", "agents"]
---

My cousin runs SaldiBox Café and needed a register. I wanted to see how far a group of coding agents could get if I only talked to one of them. I made the first commit on November 27 at 7:47 AM. Version 1.2.0 went live on the shop's tablet at 12:13 AM on November 29.

In between there were 329 commits, 29 task briefs, 33 reviews, four tagged releases, and about 27,000 lines of app and test code. At release the suite had 420 unit tests and 74 browser tests. I wrote none of the app code.

## The app

It is an offline-first web app on an Android tablet behind the counter. It covers the menu, payments with Senior and PWD discounts, a drink queue, day close, reports, and backups to Google Drive. It has to finish a sale with the network off, and that requirement shaped most of the tests.

## Planning came first

I spent the morning of the 27th on decisions, not code. I worked through 21 planning tickets with Claude, covering questions like Android or iPad, how the discount maths rounds, what the BIR wants on a printout, and what counts as an order. Five became architecture decision records. The spec reached revision 26 and the design canvas reached version 13 before any builder started.

By 5 PM I had `AGENTS.md` for what the app must be, `WORKFLOW.md` for how work moves, and `DESIGN.md` for the screens.

## The roles

Everything runs in Herdr, one terminal per agent, named `saldibox-pos / <agent>`. The sidebar shows which agent is working and which one needs me.

| Agent | Tool | Job |
|---|---|---|
| cc-orchestrator | Claude Code | Writes briefs, assigns work, merges, keeps the status page |
| cc-coder | Claude Code | Builder |
| cd-coder | Codex | Builder |
| cd-reviewer | Codex | The only reviewer |
| pi-coder | Pi | Backup builder |
| agy-coder | Antigravity | Backup builder |
| agy-auditor | Antigravity | Hands-on audit before each release |

I only type into the orchestrator. It writes a brief to `docs/build/briefs/`, sends the builder one line pointing at it, and waits. The builder works in its own git worktree, writes a report, and replies with commit hashes. The reviewer reruns the checks in its own worktree and writes APPROVE or CHANGES. Only then does the orchestrator merge.

The orchestrator may not write app code, but it may doubt everyone else. While the reviewer was down, it recomputed every worked discount example by hand before letting the money code through.

## A status page for me, Markdown for them

I asked the orchestrator to keep `task-progress.html` updated on every task, decision and merge. Markdown is for the agents. I wanted one page I could open in the morning and read top to bottom. By the end it had 136 rows. Each row says what happened in a sentence or two, and when it needs me, it says "Your call".

## The night shift

I started implementation around 10:30 PM on the 27th and posted that I expected a working build when I woke up.

Twenty-two minutes later, Codex ran out of quota for both the reviewer and one builder, with the reset at 3:33 AM. The orchestrator moved cd-coder's task to agy-coder, as my backup rule said, and paused reviews. I named agy-auditor the temporary reviewer. Its first review sent the backup task back with two real bugs.

By 11:50 PM Milestone 1 was merged with 198 unit tests passing. I went to sleep.

Then the orchestrator stalled. The log has nothing between 11:50 PM and 8:05 AM. cc-coder kept building on its own and finished the full-shift offline test at 3:28 AM, but nobody reviewed or merged it. When I woke up, two of five milestones were done, not all of them.

## The morning reshuffle

The morning went to quota juggling. At 8:08 I told the orchestrator cc-coder would close at 8:20 so I could save Claude for the orchestrator. At 8:10 agy-coder was out until noon. At 8:17 Codex was down to 4%, so I stood down both Codex agents and switched the Antigravity agents to Claude models. At 8:24 those hit their own quota. pi-coder picked up the work that was left.

Despite that, every milestone was merged by 9:41. One lint failure at 9:23 taught me something. The combined branch was approved, but when the orchestrator ran the checks itself, lint failed. Two Antigravity agents had both reported lint as passing. Now every report has to quote the last line of each check's output.

## Shipping

At 10:28 I tested on the actual tablet, a Huawei with no Google Play services. I found a real bug. After a reload, Chrome asks for folder access again, and the app showed "Backups are not being saved" every time. That became task M5-06. I also changed the branching that morning, so work now goes from a feature branch to a release branch to `main`, which is production.

v1.0.0 went out at 3:52 PM on the 28th, and the auditor passed the live site on 10 of 10 checks. Three more releases followed that night, ending with v1.2.0. Codex ran out again at 4:48 PM, and agy-auditor reviewed in its place.

## What I would keep

- One reviewer on a different model than the builder. Twelve of the 33 reviews asked for changes, and most of those were real data-safety or money bugs.
- A backup for every role, written down before the quota runs out.

## What I would change

The orchestrator needs something to wake it when it stalls, because a 20-minute heartbeat inside its own session isn't enough. I would also track quota resets in a file it reads before assigning work. That beats finding out from an error at 10:52 PM.
