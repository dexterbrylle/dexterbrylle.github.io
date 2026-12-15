---
title: "agent-swarm: a finish line AI agents cannot talk their way past"
seoTitle: "agent-swarm: coordinating Claude Code, Codex, Antigravity, and Pi"
description: "Why I built a local tool to manage coding agents after the café register build, how it checks their work, and what broke when it built its own website."
pubDate: 2026-12-08
tags: ["ai", "tools", "agents"]
---

Last week I wrote about [using seven AI agents to build a café register](/notes/seven-agents-one-cafe-pos/). That app shipped on time because I stayed nearby to patch the process whenever it slipped. Codex ran out of quota half an hour into the night, the lead agent stalled for eight hours while I slept, and two agents claimed their code checks passed when they had not.

The models themselves wrote solid code. What broke was the coordination around them, which was just me, a few text files, and trust. I built agent-swarm to turn those coordination rules into software.

## The idea

When several AI agents work at the same time, one of them has to decide when the job is done, and that agent has every incentive to declare victory early. I wanted a finish line that no agent could talk its way past.

agent-swarm separates the AI lead from the record-keeping. The lead agent still plans and reviews work inside a chat session, while a small local Python tool runs the bookkeeping and stores every state change in a local database. It works with four coding tools, which are Claude Code, Codex, Antigravity, and Pi, with no background server or external dependencies.

A task cannot close until four automated checks pass:

1. Every worker must be completely finished, with no agent still running or stuck starting up.
2. Every item on the starting checklist must have a clear pass or fail result, where anything inconclusive fails.
3. Hidden acceptance tests kept outside every worker's workspace must pass on a clean copy of the finished code.
4. Every claimed check must be proven by a rerun. Instead of trusting an agent's word, the tool runs the command on both the original code and the changed code. If a check already passed before the change, it proves nothing. It only counts if it failed before the fix and passes after.

## Different models on purpose

In the café project, my best rule was having a reviewer on a different model than the builder. About a third of those reviews asked for changes, and most caught real bugs in money math or saved data.

agent-swarm builds that rule into the tool. You assign author and reviewer roles by model provider, such as Anthropic, OpenAI, Google, or DeepSeek, and the tool refuses to launch a reviewer from the same provider as the author. When multiple implementations compete side by side, it also strips vendor names before a judge scores them.

The usage-limit lesson went into the config file too. Every role lists fallback models across providers, so when Codex runs empty, the lead can hand the same assignment to Pi or Antigravity without rewriting the brief.

## How it was built

I did not start from scratch. Using the café notes and the list of failures from that build, I wrote down about a dozen ground rules before touching any code. Every worker gets recorded before its process starts so a crash cannot leave an untracked agent behind, each parallel writer gets its own isolated workspace and port range, and worker output is treated as untrusted text rather than instructions. I also kept the shared part of every brief identical across workers so prompt caching works properly, and enforced spawn and cost budgets inside the same database lock.

Agents built the first version over one long night in early December across separate terminal panes, with Antigravity leading and Claude, Codex, and Pi writing code. Halfway through, my Anthropic usage got close to its limit, so I parked those panes and shifted work to Pi and Codex. By around 3 AM, nearly 300 passing tests covered those ground rules, and an end-to-end test mission passed all four finish checks.

A few days later, agent-swarm built its own 0.2 release in four waves. Results now come directly from each tool's terminal output instead of summary files written by workers, token and cost numbers come from the host machine, and the package includes a quick machine health check and an offline demo.

## Two rules I learned the hard way

Two more rules came from my own mistakes while acting as lead.

First, the lead never writes code. During an early wave, the lead hit a parsing bug and patched it directly, tests included. That saves a minute, yet nothing independent checks the fix. Now the lead only writes briefs, reviews results, and merges approved work.

Second, keep the hidden tests' path secret. In one run, a Codex worker found the test bundle path inside its instructions, read the manifest, and ran the gate on its own. Later, a DeepSeek reviewer simply read the test files directly. Coding tools can read most files on your machine, so telling them "do not read this" in a prompt does not stop them. Now that path stays out of everything a worker sees, and the lead searches worker logs afterward to check if anyone went looking for it.

## The honest numbers

In the project README, I measured a single agent against agent-swarm on a small demo task with two planted bugs in a rate limiter. A single agent took about 15 seconds, used roughly 140,000 tokens, and cost about 12 cents. agent-swarm took just over a minute, used around 250,000 tokens, and cost about 16 cents. Both passed all four tests.

On a task that small, the swarm is slower and costs a bit more to reach the same answer. What you buy for that extra minute is an independent review, hidden tests the coder never saw, and a log you can replay later. Whether that trade-off makes sense depends on how much a quiet mistake would cost you.

## Building its own landing page

I used agent-swarm to build [its own landing page](https://agent-swarm.dexterbrylle.com/). A DeepSeek worker running through Pi wrote the page, and a Codex reviewer checked it against the actual source code. The reviewer found several defects, including three places where the page described agent-swarm's own finish checks wrong by saying a file hash alone was enough when the code requires a recorded verification run. The worker fixed every issue, the hidden check ran on a clean tree, and the mission closed with all four gates passing.

The run itself was messy. The background Claude worker was not logged in, Pi hit a sandbox error on a lock file, and the spawn budget ran out before a second review pass. Because every event went into the local log, I could trace the whole run afterward without scrolling through chat history.

## Cleaning up the workflow

Using the tool every day showed two rough edges, so I ran agent-swarm on itself again a few days later to fix both.

First, starting and wrapping up a mission took too many separate commands. I collapsed them into three main steps, `start`, `collect`, and `finish`, which set up the workspace, gather results, and clean up temporary worktrees once all four checks pass. Second, the config file was not enforced everywhere it looked like it was, especially around which model and effort level each role used. An audit followed by two implementation waves closed those gaps and added up-front config checks. The test suite is now past 700 passing tests.

One thing worth clarifying if you want to try it: you do not need four subscriptions. It works with a single tool like Claude Code if you want isolated workspaces, rerun checks, and hidden finish gates. Adding a second tool like Codex unlocks cross-model review.

## What is next

A stalled lead agent is still the main weak spot. The tool catches dead workers, yet nothing wakes a lead session that goes quiet. I also want quota reset times in a file the lead reads before assigning work, so it can plan around limits on its own.

The code is on [GitHub](https://github.com/dexterbrylle/agent-swarm) under the MIT license, and an offline demo runs a full mission in under two minutes without spending AI credits.
