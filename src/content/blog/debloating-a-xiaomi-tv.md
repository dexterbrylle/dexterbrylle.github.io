---
title: "The TV that talked too much"
seoTitle: "Xiaomi Mi TV P1: Reducing ads and telemetry with ADB"
description: "Reducing ads and background tracking on a Xiaomi smart TV, including the mistakes I made along the way."
pubDate: 2026-11-05
tags: ["security", "privacy", "hardware"]
---

Our living room TV is a 55-inch Xiaomi Mi TV P1 running Android TV 10. Its last security update was in August 2022. We use it for cartoons on the YouTube Kids profile and basketball highlights on mine. By November, every press on the remote lagged, and switching profiles took several seconds.

One night I took two photos of the TV's About screen, gave them to Claude Code, and asked it to help clear out the bloat and background tracking. By the end of the night, free memory jumped from under 400 MB to around 1 GB, nearly 20 built-in apps were turned off, and I had lost two system apps I couldn't restore.

## Getting in

The photos gave me the TV's model number. Checking my home router showed the TV already had port 5555 open, which meant Android's debugging mode was on and I never needed the remote.

My first connection attempt failed with a `No route to host` error because my terminal app didn't have macOS Local Network permission, so I switched to one that did and connected right away.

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

## Where the memory went

The TV has about 2 GB of memory, and under 400 MB was free when I started. Mi TV+, Xiaomi's ad-supported channel app, used over 200 MB by itself. PatchWall, Xiaomi's extra home screen, used another 50 MB even though I never open it.

A background analytics app called `com.miui.tv.analytics` was also running `DataCollectorService`. The name alone doesn't prove what data it sends home, but I didn't want it running.

## Two mistakes

First, I disabled about 15 apps and restarted the TV, and every single one came back. Xiaomi's software turns disabled apps back on early in startup before anything else loads.

I switched to `pm uninstall -k --user 0`, which removes an app for the active user while leaving its installer in the system image. That survived a reboot.

Then I changed my mind and decided it was safer to only disable apps, never uninstall them. I restored all 15 apps, and most came back except two that failed with a signature error. Those two were Xiaomi's built-in user manuals, which get copied to user storage during initial setup. Uninstalling deleted those copies, and Android refused to reinstall the originals. A factory reset might bring them back, though I haven't tried.

I don't miss the manuals, though it did remind me to check where an app actually lives before removing it.

## Rules I should have written first

After that mistake, I stopped and wrote down six ground rules:

- Save the full app list, changed settings, and undo commands before touching anything.
- Disable apps instead of uninstalling them.
- Leave the active home screen, Google Play Services, the keyboard, input services, and live TV apps alone.
- Skip any package if I don't know what it does.
- Install new apps only from their official GitHub releases.
- Never root the TV, flash custom software, or sign in through automated scripts.

## What I turned off

| Group | Apps |
|---|---|
| Tracking | Xiaomi analytics, Xiaomi statistics, Google feedback, bug report sender |
| Ads and recommendations | Mi channel rows, Google TV recommendations, partner auto-installs |
| Apps with Xiaomi tracking inside | Mi TV+, Mi video player, Mi media explorer, firmware update service |
| Things I never open | PatchWall, Mi Music, Mi Gallery, Mi screensaver, Play Games, Play Movies, retail demo mode |

Each change is one command, with the undo saved right next to it:

```sh
adb shell pm disable-user --user 0 com.miui.tv.analytics
adb shell pm enable com.miui.tv.analytics   # undo
```

I also cut screen animation speeds in half so menus feel snappier, and set Private DNS to AdGuard to block known ad and tracking domains across the TV.

```sh
adb shell settings put global window_animation_scale 0.5
adb shell settings put global transition_animation_scale 0.5
adb shell settings put global animator_duration_scale 0.5
adb shell settings put global private_dns_mode hostname
adb shell settings put global private_dns_specifier dns.adguard-dns.com
```

Free memory settled around 1 GB. The home screen opens fast again, and YouTube and both HDMI inputs work fine.

## Checking the apps I kept

Turning off the main analytics app didn't prove the remaining Xiaomi apps were quiet. We pulled their installer files off the TV and scanned them for known tracking libraries and server addresses.

Four apps bundled Xiaomi's tracking code and referenced domains like `tracking.intl.miui.com` and `data.mistat.intl.xiaomi.com`, so I added all four to the disabled list. The TV's core service, `mitv.service`, also touches a tracking ID, but disabling it risks breaking basic TV functions, so it stays on.

For what I couldn't disable, I checked whether AdGuard's DNS filter blocks those tracking addresses:

```sh
dig +short @94.140.14.14 tracking.intl.miui.com      # 0.0.0.0
dig +short @94.140.14.14 data.mistat.intl.xiaomi.com # 0.0.0.0
dig +short @94.140.14.14 api.ad.xiaomi.com           # 0.0.0.0
```

The tracking addresses came back blocked, while the update and configuration addresses didn't. DNS filtering cuts down background traffic, though it won't stop every request.

Last, I listed the TV's open network connections. Every connection went to Google, Spotify, or AdGuard DNS, with nothing going to Xiaomi. One snapshot can't prove the TV never calls home, though it's a good check.

## Trade-offs that remain

A full reboot still turns the disabled apps back on, so after a power cycle I run `./debloat.sh apply` from my Mac. Normal Android apps don't have permission to disable other packages, so this cleanup can't run from inside the TV itself. I also gave up future system updates by turning off the updater, which feels like an easy trade since the last security patch was in 2022. Xiaomi's core service still runs, so DNS blocking is the only guard on it.

I did add one app, [TV Bro](https://github.com/truefedex/tv-bro), an open-source browser for Android TV. I grabbed the small build from the official GitHub release and verified its file hash before installing it.

## Next time

Next time I clean up a device like this, I will measure memory first, write the undo commands before changing anything, and check early whether a reboot resets disabled apps. I will also hand my safety rules to the AI before the first command instead of after the first mistake.

Afterwards I opened the first video on my YouTube home screen, Heat at Lakers highlights, and it played right away.
