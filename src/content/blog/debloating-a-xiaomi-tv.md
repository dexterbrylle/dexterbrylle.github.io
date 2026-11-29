---
title: "The TV that talked too much"
seoTitle: "Xiaomi Mi TV P1: Reducing ads and telemetry with ADB"
description: "Reducing ads and telemetry on a Xiaomi Mi TV P1 with ADB, including the mistakes I made along the way."
pubDate: 2026-11-05
tags: ["security", "privacy", "hardware"]
---

Our living room TV had gotten slow. Every press on the remote lagged for a beat before anything moved.

It is a 55-inch Xiaomi Mi TV P1 running Android TV 10, with its last security patch from August 2022. We use it for cartoons on the YouTube Kids profile and NBA highlights on mine. Both had become slow to open.

One night I took two photos of the About screen, handed them to Claude Code, and asked it to remove the bloat and tracking. Here is what we changed, where I messed up, and what worked.

## Find the TV on the network

The photos gave me the model number, `MITV-MOOQ2`, and my router showed the rest. The TV was on the local network as `mitv` with port 5555 already open. Network debugging was already enabled, so I did not need to touch the remote.

The first `adb connect` failed with `No route to host` because my terminal did not have macOS Local Network permission. Running the same command from a terminal that had permission worked.

```sh
adb connect <tv-ip>:5555
adb devices -l
```

If debugging is off on your TV, turn it on with the remote:

1. Go to **Settings > Device Preferences > About**.
2. Select **Build** and press OK seven times.
3. Go back to **Device Preferences > Developer options**.
4. Turn on **USB debugging**.
5. Go to **Settings > Network & Internet** and select your network to find the IP address.

## Measure before you remove

The TV has 1.8 GB of memory, and only about 390 MB was free when I started. Mi TV+, a free ad-supported channel app, used 218 MB on its own. Xiaomi's PatchWall launcher used another 48 MB, and I never open it.

Another process was also active. `com.miui.tv.analytics` ran a service called `DataCollectorService`. The name alone did not prove what it sent, but it was not something I wanted running.

## My first mistake

My first plan was to disable the apps. I disabled 14 packages and rebooted the TV. All 14 came right back. This firmware re-enables disabled packages early during boot before any apps start.

So I switched to `pm uninstall -k --user 0`, which removes an app for the current user while leaving the APK in the system image. That survived a reboot.

After that, I decided to stick to disabling packages and never uninstalling them. I reinstalled the 14 packages. Twelve restored cleanly, and two failed. Xiaomi copies its user-manual apps from `/system/customer-app` to `/data/app` during initial setup. Uninstalling them deleted the copies in `/data/app`, and reinstalling from the system image failed with a signature error. A factory reset might bring them back, though I have not tried.

Losing the two manual apps does not matter, but the lesson does. Before removing a "system" app, check where its APK actually lives. Some preinstalled apps are not in the system partition.

## The rules

After that mistake, I wrote down a short list of rules before touching anything else:

- Save the full package list, every setting I change, and the undo commands first.
- Disable packages instead of uninstalling them.
- Leave the active launcher, Play Services, keyboard, input services, and live-TV apps alone.
- Skip any package I cannot identify.
- Install new apps only from their official GitHub releases.
- Do not root the TV, flash it, or sign in through automated commands.

## The cleanup

We disabled 19 apps across four groups:

| Group | Apps |
|---|---|
| Telemetry | Xiaomi analytics, Xiaomi statistics, Google feedback, bug report sender |
| Ads and recommendations | Mi channel rows, Google TV recommendations, partner auto-installs |
| Apps with Xiaomi tracking inside | Mi TV+, Mi video player, Mi media explorer, firmware update service |
| Things I never open | PatchWall, Mi Music, Mi Gallery, Mi screensaver, Play Games, Play Movies, retail demo mode |

```sh
adb shell pm disable-user --user 0 com.miui.tv.analytics
adb shell pm enable com.miui.tv.analytics   # undo
```

I also cut the animation scales from 1.0 to 0.5 so menus respond faster, and set Private DNS to `dns.adguard-dns.com` to block known ad and tracking domains across the TV.

```sh
adb shell settings put global window_animation_scale 0.5
adb shell settings put global transition_animation_scale 0.5
adb shell settings put global animator_duration_scale 0.5
adb shell settings put global private_dns_mode hostname
adb shell settings put global private_dns_specifier dns.adguard-dns.com
```

After the cleanup, free memory jumped from about 390 MB to about 1.05 GB. The home screen opens quickly again, and both HDMI inputs and YouTube work normally.

## Look inside the apps

Disabling the analytics package did not tell me whether Xiaomi was still collecting data. To check, we pulled the APKs for the remaining Xiaomi apps and searched them for known telemetry libraries and hostnames.

Four apps bundled Xiaomi's OneTrack or MiStat libraries, referencing hosts like `tracking.intl.miui.com` and `data.mistat.intl.xiaomi.com`. Those four went into the disabled list above. The core service, `mitv.service`, also reads a MiStat device ID, but I cannot disable it without risking basic TV functions.

To cover what I could not disable, I checked each hostname against AdGuard's DNS resolver:

```sh
dig +short @94.140.14.14 tracking.intl.miui.com      # 0.0.0.0
dig +short @94.140.14.14 data.mistat.intl.xiaomi.com # 0.0.0.0
dig +short @94.140.14.14 api.ad.xiaomi.com           # 0.0.0.0
```

When I tested, AdGuard returned `0.0.0.0` for those tracking hosts, though it did not block the update and configuration hosts I checked. DNS filtering cuts down tracking, but it does not guarantee every request is blocked.

At the end, I checked the active network connections on the TV. Every open socket pointed to Google, Spotify, or AdGuard DNS. I saw no Xiaomi connections in that snapshot, though a single snapshot cannot prove the TV never calls home.

## What is not fixed

- **Each restart undoes the cleanup.** The firmware re-enables disabled apps on boot. After a reboot, I run a local `./debloat.sh apply` script from my Mac (not included here). Regular Android apps cannot disable other packages without elevated privileges.
- **No more firmware updates.** I disabled the update service. The last patch was in 2022, so I am fine with that trade.
- **The core service still runs.** DNS blocks the tracking hosts I tested, but I cannot safely disable `mitv.service`.

## One small addition

I installed [TV Bro](https://github.com/truefedex/tv-bro), an open-source browser for Android TV. I downloaded the small build from the official GitHub release and verified its SHA-256 checksum against the release page before installing it.

## What I learned

The TV was slow because background apps and trackers were using most of its memory.

Next time I do this, I will measure memory first, write the undo commands before changing anything, and check whether the firmware resets disabled packages on reboot. I will also give the AI assistant my guardrails before running the first command instead of after the first mistake.

For the final test, I opened the first video on my YouTube home screen, Heat at Lakers highlights. It started right away.
