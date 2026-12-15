---
title: "Seven agents, four subscriptions, one café register"
seoTitle: "Running seven AI coding agents to build a café register in two days"
description: "How I coordinated seven AI coding agents across four tools to build a point-of-sale app for my cousin's café, and what happened when usage limits ran out."
pubDate: 2026-12-02
tags: ["ai", "tools", "agents"]
---

My cousin runs SaldiBox Café and needed a cash register app. I wanted to see how far a group of AI coding agents could get if I only talked to one lead agent and let it manage the rest. I started early on November 27, and version 1.2 went live on the shop's tablet just after midnight on the 29th, in a little under two days.

Over those two days, the agents made more than 300 commits, worked through about 30 task briefs and over 30 code reviews, shipped four releases, and produced nearly 30,000 lines of app and test code. At launch, the suite had nearly 500 automated tests. I did not write any of the app code by hand.

## What the app does

It is an offline-first web app running on an Android tablet behind the counter. It covers the menu, payments with Senior and PWD discounts, a drink queue, end-of-day closing, sales reports, and backups to Google Drive. Because café internet can drop at any moment, the app has to complete a sale with the network off, and that requirement shaped most of our tests.

## Planning came first

I spent the first morning making product decisions rather than generating code. I worked through about 20 planning questions with Claude, which covered which tablet to target, how discount rounding should work, what the local tax authority requires on receipts, and what counts as a completed order. Five of those choices became written architecture records. The written spec went through over two dozen revisions before any builder started coding.

By late afternoon, I had three reference files ready for the agents: one for what the app must do, one for how tasks move from draft to review, and one for the screen designs.

## How the team was set up

Everything ran inside Herdr, a terminal tool that keeps one pane per agent and shows which agent is working and which one is waiting on me.

| Role | Tool | Job |
|---|---|---|
| Coordinator | Claude Code | Writes task briefs, assigns work, merges changes, updates the status page |
| Two builders | Claude Code, Codex | Build app features and tests |
| Reviewer | Codex | Re-runs checks and approves or rejects each change |
| Two backup builders | Pi, Antigravity | Step in when primary tools hit usage limits |
| Release auditor | Antigravity | Tests the live app before each release |

I only typed into the coordinator. It wrote a brief for a task, sent a builder a one-line pointer to that file, and waited. Each builder worked in its own separate copy of the codebase and replied with finished changes. The reviewer then checked out those changes in its own workspace, re-ran every check, and wrote either approve or request changes. Only after approval did the coordinator merge the work.

The coordinator was not allowed to write app code, though it could question anyone else's work. While the reviewer was offline, the coordinator worked out every discount math example by hand before letting payment code go through.

## One status page for me

While the agents worked from Markdown files, I asked the coordinator to update a single HTML status page on every task, decision, and merge. I wanted one page I could open in the morning and read from top to bottom. By the end, it held over 130 updates. Each row explained what happened in a sentence or two, and marked items that needed my decision.

## The night shift

I started the build around 10:30 PM on the first night and told the coordinator I expected a working build by morning.

Less than half an hour in, Codex ran out of usage quota for both the reviewer and one builder, and its limit would not reset until about 3:30 AM. Following my backup rule, the coordinator moved that builder's task to Antigravity and paused normal reviews. I named the release auditor as temporary reviewer, and its first review caught two real bugs.

Just before midnight, the first milestone merged with nearly 200 tests passing, and I went to sleep.

While I slept, the coordinator stalled. The log has no entries from midnight until after 8 AM. One builder kept working on its own and finished the full-shift offline test around 3 AM, but nobody was awake to review or merge it. When I woke up, only two of five milestones were done.

## The morning reshuffle

The first 20 minutes of the morning went to juggling limits. I shut down the Claude builder to save my Claude quota for the coordinator. One backup builder was locked out until noon, and Codex was almost empty, so I paused both Codex agents and switched the Antigravity agents to Claude models, which hit their own limits almost right away. Pi ended up carrying most of the remaining coding work.

Even with the reshuffling, every milestone merged before 10 AM. One snag along the way taught me an important rule. Two agents both reported that code style checks passed, yet when the coordinator ran the same check itself on the combined branch, it failed. From that point on, every agent report had to quote the last line of each check's actual output.

## Shipping

Mid-morning I tested on the café's actual tablet, a Huawei without Google Play Services, and found a real bug. After a page reload, Chrome prompted for folder access again and showed a warning that backups were not saving. We logged that as a priority fix, and I tightened our branching so work moved from a feature branch, to a release branch, and then to production.

Version 1.0 went out that afternoon, and the release auditor passed the live site on all 10 of its checks. Three more updates followed before midnight, and the day ended with version 1.2. Codex ran out of quota again around 5 PM, so the auditor handled the final reviews.

## What I would keep

- Have a different AI model review code than the one that wrote it. About a third of our reviews asked for changes, and most caught real bugs around money math or saved data.
- Write down a backup plan for every role before anyone hits a limit.

## What I would change

A coordinator needs an external wake-up signal when it stalls, because an internal reminder inside its own chat session is not reliable enough. I would also track quota reset times in a file the coordinator reads before assigning work, instead of discovering an empty account 20 minutes into the night.
