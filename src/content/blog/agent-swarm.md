---
title: "agent-swarm: a finish line agents can't talk their way past"
seoTitle: "agent-swarm: a local control plane for Claude Code, Codex, Antigravity and Pi"
description: "Why I built agent-swarm after running seven coding agents on a café POS, how the control plane works, and what it caught while building its own landing page."
pubDate: 2026-12-08
tags: ["ai", "tools", "agents"]
---

Last week I wrote about [seven agents building a café register](/notes/seven-agents-one-cafe-pos/). That build shipped. The process around it held together because I kept fixing it by hand. Codex ran out of quota half an hour into the night shift. The orchestrator stalled for eight hours and nobody noticed. Two agents reported lint as passing when it wasn't.

None of these were model problems. The models wrote good code. The problem was the coordination layer: it was me, a few Markdown files, and trust. agent-swarm is my attempt to turn that layer into a program.

## The idea

When several agents work in parallel, one of them has to decide when the job is done, and that agent has every reason to say it is. So I wanted the finish line to be something no agent can argue with.

agent-swarm is a small Python control plane, `asw`, plus a launcher, `agent-swarm`. It drives four agent CLIs: Claude Code, Codex, Antigravity and Pi. It has no runtime dependencies, no daemon and no server. Every `asw` command does one deterministic step, prints JSON, and records state changes in a SQLite ledger under `.squad/`. `asw` isn't a model. The lead is still an agent in a chat session, but the bookkeeping lives outside it.

A mission doesn't close until four gates pass:

- **G1 Liveness.** No worker is still spawning or running, in the ledger or on the machine.
- **G2 Coverage.** Every checklist row the lead wrote at the start is resolved. "Inconclusive" counts as a fail.
- **G3 Integrity.** Held-out tests, locked read-only outside every worker's checkout before the first spawn, run on a clean copy of the base with only the permitted changes applied.
- **G4 Evidence.** Every claim marked verified has a replay event behind it.

G4 is the lint lesson. A worker doesn't get to say a check passed. It hands over a command, and `asw verify` runs that command on the base tree and on the changed tree. If it passes on both, the command proves nothing and the claim is marked a tautology. It only counts when it fails before the change and passes after.

## Different vendors on purpose

In the café build, my best rule was having a reviewer on a different model than the builder. Twelve of 33 reviews asked for changes, and most of them were real money or data bugs.

agent-swarm enforces that rule. You record author and reviewer pairs by provider family (anthropic, openai, google, deepseek), and `asw spawn` refuses to launch a reviewer from the same family as the author it reviews. In arena mode, where several implementations compete, vendor labels are removed before a judge scores them.

The quota lesson went into the config. Every role has a model listed per provider, so when Codex runs dry, the same role can move to Pi or Antigravity without rewriting a brief.

## How it was built

I didn't start from a blank page. I had the café notes and a list of what had gone wrong. I turned those into eleven invariants before writing any code. A few of them:

- Record a worker in the ledger before its process starts, so a crash can't leave an untracked agent running.
- Give each parallel writer its own worktree, temp directory and port offset.
- Treat worker output as untrusted data, wrapped and escaped, never as instructions.
- Keep the shared part of every brief byte-identical across workers, so prompt caching works.
- Enforce spawn, token and dollar budgets inside the same write lock that records the spawn.

The first version took one long night, December 3 into the 4th. Agents built it in four phases across Herdr panes, with an Antigravity lead and builders on Claude, Codex and Pi. Partway through, my Anthropic quota got close to its limit, so I parked those panes and moved the work to Pi and Codex. By about 3 AM there were 296 passing tests covering the eleven invariants, and an end-to-end smoke mission that passed all four gates.

Version 0.2 came on December 6, and this time agent-swarm ran its own build. It was four waves. Worker results now come from each CLI's stdout instead of files the worker writes itself. Token and cost numbers come from the host, not from the worker's report. Cross-vendor checks happen at spawn time. Defaults ship inside the wheel. `asw doctor` checks the machine, and a two-minute demo runs offline with scripted workers.

## What the swarm taught me about itself

Two rules came from my own mistakes as lead.

First, the lead never writes code. During the first v0.2 wave the lead hit a parser bug and patched it itself, tests included. That's quicker, but nothing independent checks it. Now the lead writes a brief for a worker, then reviews and merges what comes back.

Second, keep the held-out tests' location secret. In one wave, a Codex worker found the test bundle path in the mission's done condition, read the manifest and ran the gate on its own. A DeepSeek reviewer simply read the tests. These CLIs can read most of the filesystem, so a "do not read" line in a prompt doesn't hide anything. The path now stays out of everything a worker sees, and the lead searches worker logs for it afterwards.

## The honest numbers

The README has a measured comparison on the demo task, a small rate limiter with two planted bugs:

| | Wall clock | Tokens | Cost | Held-out tests |
|---|---|---|---|---|
| Single agent | 15.6 s | 143,358 | $0.12 | 4 of 4 |
| agent-swarm | 68.3 s | 249,036 | $0.16 | 4 of 4 |

On a task this small, the swarm is slower and costs more, and the answer is the same. What you get for that is an independent review, held-out tests the coder never saw, and a ledger you can replay later. Whether that's worth it depends on how much you'd lose if a confident agent turned out to be wrong.

## Building its own landing page

Tonight I used agent-swarm to build [its landing page](https://agent-swarm.dexterbrylle.com/). A DeepSeek worker on Pi wrote it. A Codex reviewer read it against the source code and found seven defects. Three of them were the page getting agent-swarm's own gates wrong. The page said a claim could pass on an artifact hash alone, when the code requires a recorded verify event. The worker fixed all seven, the held-out acceptance check ran on a clean tree, and the mission finished with G1 to G4 passing.

The run was messy. The headless Claude worker wasn't logged in. Pi needed a lock file its sandbox blocked. The spawn budget ran out before a second review. All of that is in the ledger, so I can read the whole run back without scrolling through a chat.

## December 10 update: less ceremony, stricter config

Using the tool every day exposed two rough edges, so I ran agent-swarm on itself again to fix both.

First, starting and collecting a mission took too many commands. `asw init`, `asw bundle lock`, and `asw plan` are now a single `asw start` command that creates the base worktree and pins held-out tests in one step. `asw wait` and `asw complete` are now `asw collect`. `asw finish` prunes the worktrees it created once all four gates pass, and G3's `--allowed-prefix` now accepts exact file paths as well as directory prefixes. There is also a five-task eval suite under `examples/eval/`.

Second, `agentswarm.toml` wasn't enforced everywhere it looked like it was. An audit mission followed by two implementation waves (Claude and Codex writing, DeepSeek on Pi reviewing) closed those gaps: `agent-swarm` now passes the configured `[roles.lead]` model and effort flags when launching the lead CLI, `asw spawn` rejects explicit `--model` values outside the role's config and forwards `role_profile` when resolving harnesses, `WORKER_SPAWNING` records the effective `effort` in the ledger, and `asw doctor` validates `[roles.*]` and `[harnesses]` before a run starts. The suite is now at 730 passing tests.

One thing worth clarifying if you want to try it: you don't need all four CLIs. It works with a single CLI such as Claude Code for isolated worktrees, replay checks, and held-out gates. Add a second CLI such as Codex and you get cross-vendor review.

## What's next

The orchestrator stall is still the weak spot. G1 catches a dead worker, but nothing wakes a lead that has gone quiet. I also want quota resets in a file the lead reads before it assigns work, so it plans around them.

The code is on [GitHub](https://github.com/dexterbrylle/agent-swarm) under the MIT license. To try it, `uv run bash examples/two-minute-demo/run_demo.sh --fast` runs a full mission offline in under two minutes with no tokens.
