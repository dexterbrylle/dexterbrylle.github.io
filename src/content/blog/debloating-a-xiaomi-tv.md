---
title: "The TV that talked too much"
seoTitle: "Xiaomi Mi TV P1: Reducing ads and telemetry with ADB"
description: "Reducing ads and telemetry on a Xiaomi Mi TV P1 with ADB, including the mistakes I made along the way."
pubDate: 2026-11-05
tags: ["security", "privacy", "hardware"]
---

Our living room TV is a 55-inch Xiaomi Mi TV P1 on Android TV 10. Its last security patch is from August 2022. We use it for cartoons on the YouTube Kids profile and NBA highlights on mine. By November every press on the remote lagged, and both profiles took seconds to open.

One night I took two photos of the About screen, gave them to Claude Code, and asked it to remove the bloat and tracking. By the end, free memory had gone from about 390 MB to about 1.05 GB, 19 apps were disabled, and I had lost two system apps I can't get back.

## Getting in

The photos gave me the model number, `MITV-MOOQ2`. My router listed the TV as `mitv` with port 5555 open, so network debugging was already on and I never picked up the remote.

The first `adb connect` failed with `No route to host`. My terminal didn't have macOS Local Network permission. The same command worked from a terminal that did.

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

The TV has 1.8 GB of memory. About 390 MB was free when I started. Mi TV+, Xiaomi's free channel app with ads, used 218 MB by itself. PatchWall, Xiaomi's launcher, used 48 MB, and I never open it.

`com.miui.tv.analytics` was also running a service called `DataCollectorService`. The name doesn't prove what it sends. I still didn't want it running.

## Two mistakes

First I disabled 14 packages and rebooted. All 14 came back. This firmware re-enables disabled packages early in boot, before any app starts.

So I switched to `pm uninstall -k --user 0`. That removes an app for the current user and leaves the APK in the system image, and it survived a reboot.

Then I changed my mind and decided to only ever disable, never uninstall. I reinstalled the 14 packages. Twelve came back. Two failed with a signature error. They were Xiaomi's user manual apps, which get copied from `/system/customer-app` to `/data/app` during first setup. Uninstalling deleted the copies, and the originals wouldn't reinstall. A factory reset might restore them. I haven't tried.

I don't miss the manuals. The lesson is that some preinstalled apps don't live in the system partition, so check where the APK is before you remove one.

## Rules I should have written first

After that I stopped and wrote these down:

- Save the full package list, every setting I change, and the undo commands before changing anything.
- Disable packages, don't uninstall them.
- Leave the active launcher, Play Services, the keyboard, input services, and live TV apps alone.
- Skip any package I can't identify.
- Install new apps only from their official GitHub releases.
- Don't root, don't flash, and don't sign in through scripted commands.

## What we disabled

| Group | Apps |
|---|---|
| Telemetry | Xiaomi analytics, Xiaomi statistics, Google feedback, bug report sender |
| Ads and recommendations | Mi channel rows, Google TV recommendations, partner auto-installs |
| Apps with Xiaomi tracking inside | Mi TV+, Mi video player, Mi media explorer, firmware update service |
| Things I never open | PatchWall, Mi Music, Mi Gallery, Mi screensaver, Play Games, Play Movies, retail demo mode |

Each one is a single command, with the undo saved next to it:

```sh
adb shell pm disable-user --user 0 com.miui.tv.analytics
adb shell pm enable com.miui.tv.analytics   # undo
```

I also cut the animation scales from 1.0 to 0.5 and set Private DNS to AdGuard to block known ad and tracking domains for the whole TV.

```sh
adb shell settings put global window_animation_scale 0.5
adb shell settings put global transition_animation_scale 0.5
adb shell settings put global animator_duration_scale 0.5
adb shell settings put global private_dns_mode hostname
adb shell settings put global private_dns_specifier dns.adguard-dns.com
```

Free memory went to about 1.05 GB. The home screen opens fast again, and YouTube and both HDMI inputs work.

## Checking the apps I kept

Disabling the analytics package didn't tell me whether the other Xiaomi apps still collected data. So we pulled their APKs and searched them for known telemetry libraries and hostnames.

Four bundled Xiaomi's OneTrack or MiStat libraries and referenced hosts like `tracking.intl.miui.com` and `data.mistat.intl.xiaomi.com`. Those four are in the table above. The core service, `mitv.service`, also reads a MiStat device ID, but disabling it could break basic TV functions, so it stays.

For what I couldn't disable, I checked the hostnames against AdGuard's resolver:

```sh
dig +short @94.140.14.14 tracking.intl.miui.com      # 0.0.0.0
dig +short @94.140.14.14 data.mistat.intl.xiaomi.com # 0.0.0.0
dig +short @94.140.14.14 api.ad.xiaomi.com           # 0.0.0.0
```

The tracking hosts came back blocked. The update and configuration hosts I checked did not. DNS filtering cuts tracking down. It doesn't stop every request.

Last, I listed the TV's open network connections. Every socket went to Google, Spotify, or AdGuard DNS, with nothing to Xiaomi. One snapshot can't prove the TV never calls home.

## Still broken

- **A reboot undoes the cleanup.** The firmware re-enables the disabled apps, so after each restart I run `./debloat.sh apply` from my Mac. I haven't published that script. A normal Android app can't disable other packages without elevated privileges, so this can't run on the TV itself.
- **No more firmware updates.** I disabled the update service. The last patch was in 2022, so I'll take that trade.
- **`mitv.service` still runs.** DNS blocks the tracking hosts I tested, and that's all I can do about it.

I added one app, [TV Bro](https://github.com/truefedex/tv-bro), an open-source browser for Android TV. I took the small build from the official GitHub release and checked its SHA-256 against the release page before installing.

## Next time

I'll measure memory first, write the undo commands before the first change, and check whether the firmware resets disabled packages on boot. I'll also give the AI my rules before the first command, not after the first mistake.

The test at the end was opening the first video on my YouTube home screen, Heat at Lakers highlights. It started right away.
