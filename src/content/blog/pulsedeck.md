---
title: "PulseDeck, my first ESP32 build"
seoTitle: "PulseDeck: a first ESP32 desk display, from starter kit to working prototype"
description: "I had never built an IoT device. In under 16 hours I had a small desk display working, after wiring a few things wrong."
pubDate: 2026-12-23
tags: ["hardware", "software", "ai"]
---

I opened an ESP32 starter kit at around 10 PM on December 22. I had never built an IoT device before. By 1:30 PM the next day, a tiny screen on my desk was showing the time, my tasks, and the song playing on my Mac. I slept in between.

I call it PulseDeck. It is still a breadboard with too many wires.

<figure class="narrow">
  <video controls muted playsinline preload="none" width="720" height="1280" poster="/images/notes/pulsedeck/build-poster.webp" aria-label="PulseDeck build in 37 seconds: the starter kit, the first four wires, the buttons and sensor, then each page on the screen. The clip has on-screen captions and no sound."><source src="/images/notes/pulsedeck/build.mp4" type="video/mp4"></video>
  <figcaption>The build in 37 seconds. No sound.</figcaption>
</figure>

## Who did what

I did the wiring and testing. Claude and Codex wrote the code. I did not write any of it by hand.

I had a written plan and screen mockups before the kit was open. For most of the wiring, I sent Claude a photo of the breadboard and kept the USB cable unplugged until it had checked my work. That caught mistakes I could not have spotted myself.

<figure>
  <img src="/images/notes/pulsedeck/kit.webp" alt="Parts from the starter kit on a desk: a breadboard, buttons, jumper wires, sensors, resistors, and the ESP32 in an antistatic bag." width="1360" height="1020">
  <figcaption>I had to ask which of these were the jumper wires.</figcaption>
</figure>

## Four wires

The first goal was to get the screen to say hello. It needs four wires: power, ground, and two for data.

I started by pushing the ESP32 and the screen straight into the breadboard, side by side. Holes in a breadboard are joined in rows, and the long lines at the edges are joined from end to end. One side of the ESP32 was sitting in a power line, which could have shorted the board. Claude saw it in the photo and told me not to plug it in.

I moved the ESP32 off the breadboard and connected it with jumper wires. The screen lit up at about 10:30 PM.

The clock came next, and it showed only dashes. I had typed my Wi-Fi password wrong.

<div class="pair">
<figure>
  <img src="/images/notes/pulsedeck/hello.webp" alt="The ESP32 beside a breadboard, joined by four wires to a small screen that says Hello." width="900" height="1200">
  <figcaption>10:32 PM, first message on the screen.</figcaption>
</figure>
<figure>
  <img src="/images/notes/pulsedeck/buttons.webp" alt="Two red buttons below the screen on the breadboard, with more jumper wires around them." width="900" height="1200">
  <figcaption>The next morning, with two buttons.</figcaption>
</figure>
</div>

## Buttons and a room sensor

PulseDeck has two buttons. MODE changes the page. ACT does something on that page, such as marking a task done.

I sent Claude a photo of four parts and asked if they were the buttons. Two were button caps and the other two were buzzers. The next morning I held up a blue relay module when I was meant to be looking for the temperature sensor. The sensor was the much smaller blue part, and its first reading was 30 °C.

## The light and the missing knob

I wanted a knob for the Mac's volume and a light that changes color when something needs attention. I wired both, then ran out of jumper wires. The knob had to go.

The light took four tries:

1. I put its ground wire in the left rail. Only the right rail was connected to ground.
2. I read hole `d27` on the breadboard as pin `D27` on the ESP32. They have nothing to do with each other.
3. The light was in backwards, so it glowed red when the screen said BLUE.
4. After I turned it around, only green worked. The red and blue rows had loose connections.

For the last one, Claude put a live connection test on the screen. I pushed the parts back in until all three colors read OK.

<div class="pair">
<figure>
  <img src="/images/notes/pulsedeck/knob.webp" alt="The breadboard with a metal volume knob, a clear light, a blue sensor, two red buttons, and wires crossing over them." width="900" height="1200">
  <figcaption>With the knob.</figcaption>
</figure>
<figure>
  <img src="/images/notes/pulsedeck/light.webp" alt="The same breadboard from above with the knob gone and wires looping over the screen, buttons, and light." width="900" height="1200">
  <figcaption>Without it. The wires did not get any tidier.</figcaption>
</figure>
</div>

## What it shows

| Page | What is on it | Hold ACT to |
|---|---|---|
| Home | Time and weather in Manila and Abu Dhabi, room temperature | Swap the two cities |
| Today | Open tasks | Mark one done |
| Reminders | The next reminder and a countdown | Snooze for 10 minutes |
| AI usage | What is left of my 5-hour Claude, Codex, and Antigravity limits | Go back to all three |
| Mac mini | CPU, memory, and free disk space | |
| Focus | A 25-minute timer with 5-minute breaks | Reset it |
| Now Playing | The song in Spotify or Apple Music | Skip it |
| Dex-Bot | A small robot that tells me what needs attention | Turn on quiet mode |

Focus replaced a page of CPU history. The Mac mini page already showed CPU, and I never needed two.

<figure class="narrow">
  <video controls muted playsinline preload="none" width="720" height="900" poster="/images/notes/pulsedeck/pages-poster.webp" aria-label="A thumb presses the MODE button and the screen steps through the clock, tasks, reminders, AI limits, Mac mini, focus timer, music, and Dex-Bot pages. No sound."><source src="/images/notes/pulsedeck/pages.mp4" type="video/mp4"></video>
  <figcaption>Going through the pages with MODE. A 12-second wait for the song is cut out.</figcaption>
</figure>

## Where the data comes from

The ESP32 keeps the time and reads the room sensor. The rest comes over Wi-Fi from a small Go program on my Mac mini. It fetches the weather, checks the Mac, asks Spotify or Apple Music what is playing, and reads tasks and reminders from a text file.

The AI limits come from [Tada](/notes/tada/), the menu bar app I made earlier this month. It could already print its numbers as text, so I did not have to build that part again.

If the Mac is off, the clock and room temperature still work. The other pages say they are offline, and Dex-Bot goes to sleep.

<figure class="narrow">
  <img src="/images/notes/pulsedeck/dex-bot-asleep.webp" alt="The screen shows Dex-Bot with closed eyes and the words Solo clock mode." width="900" height="1200">
  <figcaption>Dex-Bot when the Mac is unreachable.</figcaption>
</figure>

## Bugs on the software side

Skipping a song needed extra care. If the Mac skips the track but its reply gets lost, the deck sends the request again, and a simple version would skip two songs. Each press now carries its own ID, so the Mac can tell a repeat from a new press.

Another bug came from dates. A reminder with a mistyped year could make the deck reject everything the Mac sent, including the weather. An agent found it while testing the Mac program, before it happened to me.

The last one was my mistake. The music buttons kept saying `Not sent` because I had restarted the old version of the program. The new one was in the same folder under a slightly different name.

## What is left

- It needs a case. I do not have a 3D printer, so I am looking at a clear plastic electronics box.
- The wires need replacing with shorter ones, which I have picked out.
- The room sensor can be off by about 2 °C, and I have not compared it with another thermometer.
- It has been running for less than a day.

The code is private for now.
