---
title: "Tada: four AI quotas in the macOS menu bar"
seoTitle: "Tada: a Rust macOS menu bar app for Claude, Codex, Antigravity and DeepSeek quotas"
description: "Why I built a small menu bar app to watch 5-hour and weekly AI quotas, how agents built it overnight, and what the reviews and memory checks caught."
pubDate: 2026-12-14
tags: ["ai", "tools", "macos"]
---

At the end of [the café register note](/notes/seven-agents-one-cafe-pos/), I wanted a way to track quota resets across Claude, Codex, Antigravity and Pi. In that build I found out Codex was empty from an error 20 minutes into the night shift. Tada is the menu bar app I built to watch those numbers. It does not feed quotas to agents. It only shows them to a person.

I built it with [agent-swarm](/notes/agent-swarm/) over the night of December 13 to 14, 2026.

## What it shows

Tada is a macOS menu bar app written in Rust with `objc2` and AppKit. It shows remaining quota for Claude, Codex and Antigravity, along with the prepaid DeepSeek balance used through Pi.

The menu bar icon draws one small vertical bar per tool for its 5-hour quota, plus a dot for DeepSeek since it has no maximum. Opening the menu shows one gauge for each supported tool it finds set up on the Mac (four on mine). Clicking a gauge unfolds that tool's 5-hour and weekly limits with reset times, and "Show details" opens all of them in place without closing the menu. Each tool has its own color, quota under 15% turns red, and anything used up turns grey until the reset.

<img src="/images/projects/tada.webp" alt="Tada in dark mode: the folded four-gauge view, Claude expanded, and all tool details open." width="1200" height="630" style="display:block;width:100%;height:auto">

## How it reads the tools

Tada runs each tool's CLI (`claude -p "/usage"`, `codex app-server`, `agy usage --json`) and calls DeepSeek's balance endpoint with `curl`. None of these reads use model tokens. It never reads, stores or sends Claude, Codex or Antigravity tokens, and never calls those vendors' servers directly. The DeepSeek key is the only secret it handles, sent only to `api.deepseek.com`.

Data refreshes every 15 minutes, when the menu opens with readings over 60 seconds old, and on `⌘R`. Reads run sequentially because each CLI can take around 200 MB while running (205 MB for Claude, 228 MB for Antigravity), which is freed on exit. If a read fails, the last good numbers stay dimmed with their timestamp. The rule was to never guess a number.

## Built overnight

I started with a spec, a design document and an HTML mockup, split into two missions: the working app first, then the colors and folding menu. The first commit landed at 10:16 PM on December 13. I went to sleep during the second mission, and the finished version was committed at 4:43 AM on December 14. The Mac was asleep for about three of those hours (around 1:30 to 4:33 AM), which nobody had planned for.

I wrote none of the app code. Claude led and wrote no code or tests. Codex wrote the menu and icon. Pi on DeepSeek wrote the parsers, the process runner and the packaging. Claude Sonnet wrote the acceptance tests, locked away from the agents writing the code. Antigravity on Gemini only reviewed. By morning, 311 tests passed.

## What went wrong

Antigravity's two reviews each reported eight findings.

The worst finding in the first mission was around `curl`. Tada passed the DeepSeek key to `curl` over stdin so it would not appear in the process list, but `curl` reads `~/.curlrc` by default. A trace, proxy or extra URL setting in that file could have written the key to disk or sent it to another host. Passing `-q` as the first argument, requiring HTTPS and disabling redirects fixed it before the app was finished. No key was leaked.

The same review caught reset times that would have been an hour off around daylight saving changes.

Three more issues showed up in use:

- **Stale offline numbers from Claude.** With no network, `claude -p "/usage"` repeats its last saved numbers without saying they are old, so Tada looked current while offline. Reading a timestamp in `~/.claude.json` lets Tada treat any reading over 15 minutes old as failed.
- **Mismatched gauges.** The gauges first showed each tool's lowest limit, so Claude showed its weekly quota while the others showed their 5-hour one. I noticed this while using it and asked for 5-hour quotas on every gauge. A tool can now look healthy on its gauge while its weekly limit is used up, though the details still say "Used up".
- **Hidden icon on quit.** Quitting the app caused macOS to save its menu bar icon as hidden. Fixed.

Memory also missed its 20 MB limit at first, climbing to 20.5 MB after 30 minutes. Asking the allocator to return freed memory did nothing and was removed. The cause was half-empty memory pages kept after drawing the menu. Adding `MallocSpaceEfficient=1` to `Info.plist` fixed it.

## December 14 update: five fixes the same day

That afternoon I ran a third, smaller mission for five fixes I had listed. Codex and Pi wrote the code, and Antigravity reviewed it.

- **CLIs installed through a Node version manager.** A menu bar app does not get the shell's `PATH`, so Tada builds a short one. When a CLI was a symlink, the `node` next to the real file was not on it. My spec said to resolve the link to its final target. Claude caught that this still misses my own example: npm's command is itself a link into `node_modules`, and `node` sits beside that middle link. Tada now follows the links one at a time.
- **Other login shells.** When a CLI is not in the usual folders, Tada asks the login shell where it is. It only asked zsh. It now asks bash or fish first if that is your shell, then zsh. fish is not installed on my Mac, so only its command text is tested.
- **Less work while the menu is closed.** Every refresh was rebuilding a menu nobody could see. Now only the icon and its VoiceOver label update until the menu opens. I have not measured what that does to memory yet.
- **Two small ones.** Tada now gives its own name and version to Codex instead of the old working name, and a lint warning is gone.

Antigravity had one finding, which I have left open. The extra folders go at the end of `PATH`, as my spec asked, so a Homebrew `node` would still be used before the one beside the CLI. The suite is now at 324 passing tests. I also checked offline behavior by hand, and it works.

## Measured on the installed app

These numbers are from the overnight build, before the update above.

| Measure | Result | Target |
|---|---|---|
| Memory after 1 hour | 17.2 MB | 20 MB |
| Memory after 6 hours | 18.2 MB, with a brief peak of 20.5 MB | 20 MB |
| Processor time over 1 idle hour | 0.1 s | close to 0 |
| Program size | 0.57 MB | 2 MB |
| Menu opening time | 55 to 70 ms | 50 ms, missed |

A bare native menu takes about 52 ms on the same Mac, so there is little left to gain.

## What is still open

- The 24-hour memory check was stopped after 6 hours, so there is no 24-hour number.
- Tested only on macOS 27 (built for macOS 14 or later on Apple silicon; 14, 15 and 26 are untested).
- "Open at login" now registers with macOS, but I have not restarted to see it launch. The app sits on an external drive, which may not be ready that early.
- Claude's numbers are parsed from prose, so a wording change will break that read. It is designed to show a failed read then, never a wrong number.
- I have not seen what the tools print for API-key accounts, so that handling is a guess.

The code is private and there is no download.
