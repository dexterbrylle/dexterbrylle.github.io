---
title: "Tada: four AI quotas in the macOS menu bar"
seoTitle: "Tada: a Mac menu bar app for Claude, Codex, Antigravity, and DeepSeek limits"
description: "Why I built a small Mac menu bar app to watch 5-hour and weekly AI usage limits, how agents built it overnight, and what testing caught."
pubDate: 2026-12-14
tags: ["ai", "tools", "macos"]
---

At the end of [the café register note](/notes/seven-agents-one-cafe-pos/), I wanted a simple way to watch usage resets across Claude, Codex, Antigravity, and Pi. In that build, I only found out Codex was empty when it failed 20 minutes into the night shift. Tada is the menu bar app I built so I can keep an eye on those numbers myself.

I built it with [agent-swarm](/notes/agent-swarm/) overnight in mid-December.

## What it shows

Tada is a native macOS menu bar app written in Rust. It shows remaining usage for Claude, Codex, and Antigravity, along with the prepaid DeepSeek balance used through Pi.

The menu bar icon draws one small vertical bar per tool for its 5-hour limit, plus a dot for DeepSeek since prepaid credit has no reset window. Opening the menu shows one gauge for each supported tool found on the Mac, which is all four on mine. Clicking a gauge expands that tool's 5-hour and weekly limits with reset times, and "Show details" opens all of them in place. Each tool has its own color, anything under 15% turns red, and an empty limit turns grey until it resets.

<img src="/images/projects/tada.webp" alt="Tada in dark mode: the folded four-gauge view, Claude expanded, and all tool details open." width="1200" height="630" style="display:block;width:100%;height:auto">

## How it checks usage

Tada runs each tool's built-in command-line check and fetches DeepSeek's balance directly over HTTPS. None of these checks spend AI model credits. It never reads, stores, or sends your Claude, Codex, or Antigravity login tokens, and never calls those vendors' servers directly. The DeepSeek API key is the only secret it handles, sent straight to DeepSeek.

Data refreshes every 15 minutes, when the menu opens with readings over a minute old, and when you press `⌘R`. Checks run one at a time because each tool can temporarily use around 200 MB of memory while running, which it frees on exit. If a check fails, the last good numbers stay dimmed with their timestamp so Tada never guesses a number.

## Built overnight

I started with a written spec, a design note, and an HTML mockup, split into two missions: the working core first, then the colors and folding menu. The first commit landed around 10 PM, I went to sleep during the second mission, and the finished version was committed before 5 AM. My Mac slept for about three hours overnight, which nobody had planned for, and the build resumed when it woke.

I did not write any of the app code. Claude led without touching code or tests, Codex wrote the menu and icon, Pi on DeepSeek wrote the parsers and packaging, another Claude model wrote hidden acceptance tests kept away from the builders, and Antigravity reviewed everything. By morning, over 300 tests passed.

## What went wrong

Antigravity's reviews flagged several issues across both missions, including two serious ones.

The worst catch was around `curl`. Tada passed the DeepSeek key to `curl` through standard input so it would not appear in the system process list, yet `curl` still reads a user's personal config file by default. A trace, proxy, or extra URL setting in that file could have written the key to disk or sent it to another host. Telling `curl` to ignore local config files, require HTTPS, and block redirects fixed that hole before the app shipped, and no key ever leaked.

The same review also caught reset times that would have been an hour off around daylight saving changes.

Three more issues showed up as soon as I started using it. First, when my Mac was offline, Claude's CLI repeated its last saved numbers without warning they were old, which made stale data look fresh. Reading a timestamp in Claude's local state file lets Tada treat any reading over 15 minutes old as failed. Second, the gauges first showed whichever limit was lower, so Claude displayed its weekly quota while the others showed their 5-hour quota. Asking for 5-hour limits on every gauge fixed that mismatch, and the expanded view still shows "Used up" when a weekly limit hits zero. Third, quitting the app caused macOS to remember the menu bar icon as hidden, which took a small fix.

Memory also crept past my 20 MB limit after half an hour because macOS kept half-empty memory pages around after drawing the menu. Turning on a macOS memory-efficiency setting in the app bundle fixed it.

## Same-day fixes

That afternoon I ran a smaller mission for five fixes I had listed, with Codex and Pi writing the code and Antigravity reviewing it.

The trickiest bug involved tools installed through a Node version manager. A Mac menu bar app does not inherit your terminal's `PATH`, so Tada builds its own short list of folders. When a tool was a symlink, jumping straight to the final target file missed the `node` binary sitting next to the intermediate link inside `node_modules`. Walking symlinks one step at a time solved it.

I also updated Tada to check `bash` or `fish` when one of those is your login shell instead of only asking `zsh`, though I do not have `fish` installed to test beyond the command text. Tada also stopped rebuilding the menu while it sits closed, dropped an old working name from its request header, and cleared a small compiler warning.

Antigravity left one minor note open: extra search folders go at the end of `PATH` as my spec requested, so a Homebrew-installed `node` still takes priority over one next to the tool. The test suite is now over 320 passing tests, and I tested offline behavior by hand.

## Measured on the installed app

On the overnight build installed on my Mac, memory stayed under 20 MB after an hour and hovered around 20 MB after six hours. Idle processor time over an hour was under a second, the compiled app is under 1 MB, and clicking the icon opens the menu in roughly 60 to 70 milliseconds. That misses my 50-millisecond goal slightly, though a bare native menu on the same Mac already takes around 50 milliseconds, so there is little room left to gain.

## What is still open

- I stopped the long memory check after six hours, so I do not have a 24-hour reading yet.
- I have only tested the app on my own Mac, even though it is built for recent Apple silicon versions of macOS.
- Open at login registers with macOS, though I have not rebooted to watch it launch, and the app sits on an external drive that may not mount early enough at startup.
- Claude's numbers are parsed from plain text output, so a wording change from Anthropic will break that check. By design, it will show a failed read rather than a wrong number.
- I have not seen what these tools print for direct API-key accounts, so that case is untested.

The code is private and there is no public download.
