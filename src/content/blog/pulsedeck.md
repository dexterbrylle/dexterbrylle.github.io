---
title: "PulseDeck, my first ESP32 build"
seoTitle: "PulseDeck: my first ESP32 desk display"
description: "I built a small ESP32 desk display in under 16 hours with no prior IoT experience and a few wiring mistakes along the way."
pubDate: 2026-12-23
tags: ["hardware", "software", "ai"]
---

I opened an ESP32 starter kit last night around 10 PM, never having built an IoT device before. By 1:30 PM today, a small screen on my desk was showing the time, my tasks, and whatever song was playing on my Mac. I call it PulseDeck, and right now it's still a breadboard with too many wires.

<figure class="narrow">
  <video controls muted playsinline preload="none" width="720" height="1280" poster="/images/notes/pulsedeck/build-poster.webp" aria-label="PulseDeck build in 37 seconds: the starter kit, the first four wires, the buttons and sensor, then each page on the screen. The clip has on-screen captions and no sound."><source src="/images/notes/pulsedeck/build.mp4" type="video/mp4"></video>
  <figcaption>37 seconds of the build, no sound.</figcaption>
</figure>

## Who did what

I did the planning, wiring, and testing while Claude and Codex wrote the code, so I didn't write any of it by hand (made minor changes on layout and data ingestion).

Before opening the kit, I already had a written plan and screen mockups ready. For most of the wiring, I sent Claude a photo of the breadboard and kept the USB cable unplugged until it checked my work. That caught mistakes I wouldn't have spotted myself.

<figure>
  <img src="/images/notes/pulsedeck/kit.webp" alt="Parts from the starter kit on a desk: a breadboard, buttons, jumper wires, sensors, resistors, and the ESP32 in an antistatic bag." width="1360" height="1020">
  <figcaption>I had to ask which of these were the jumper wires.</figcaption>
</figure>

## Four wires

First I wanted the screen to say hello, which takes four wires: power, ground, and two for data.

I started by pushing the ESP32 and the screen straight into the breadboard side by side. On a breadboard, the inner holes connect in rows and the long rails along the edges run end to end, so one side of the ESP32 ended up sitting on a power rail. That could've shorted the board. Claude spotted it in the photo and told me not to plug it in.

I moved the ESP32 off the breadboard and connected it with jumper wires instead. The screen lit up around 10:30 PM.

When I added the clock right after, it only showed dashes because I'd typed my Wi-Fi password wrong. 😅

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

PulseDeck has two buttons. MODE switches between pages, and ACT handles the action for whichever page you're on, like marking a task done.

I sent Claude a photo of four parts to ask if they were the buttons, and it turned out two were button caps and the other two were buzzers. The next morning I held up a blue relay module while looking for the temperature sensor. The actual sensor was a much smaller blue part, and its first reading was 30 °C.

## The light and the missing knob

I wanted a volume knob for my Mac and a light that changes color when something needs attention. After wiring both up, I ran out of jumper wires and dropped the knob.

Getting the light working took four tries:

1. I put its ground wire in the left rail when only the right rail was connected to ground.
2. I mistook hole `d27` on the breadboard for pin `D27` on the ESP32, which aren't related.
3. I plugged the light in backwards, so it glowed red when the screen said BLUE.
4. Once I turned it around, only green worked because the red and blue rows had loose connections.

For that last issue, Claude put a live connection test on the screen, and I pushed the parts back in until all three colors read OK.

<div class="pair">
<figure>
  <img src="/images/notes/pulsedeck/knob.webp" alt="The breadboard with a metal volume knob, a clear light, a blue sensor, two red buttons, and wires crossing over them." width="900" height="1200">
  <figcaption>With the knob.</figcaption>
</figure>
<figure>
  <img src="/images/notes/pulsedeck/light.webp" alt="The same breadboard from above with the knob gone and wires looping over the screen, buttons, and light." width="900" height="1200">
  <figcaption>With the knob removed, the wires didn't get any tidier.</figcaption>
</figure>
</div>

## What it shows

| Page | What's on it | Hold ACT to |
|---|---|---|
| Home 🏠| Time and weather in Manila and Abu Dhabi, room temperature | Swap the two cities |
| Today | Open tasks | Mark one done |
| Reminders | The next reminder and a countdown | Snooze for 10 minutes |
| AI usage | What's left of my 5-hour Claude, Codex, and Antigravity limits | Go back to all three |
| Mac mini | CPU, memory, and free disk space | |
| Focus | A 25-minute timer with 5-minute breaks | Reset it |
| Now Playing | The song in Spotify or Apple Music | Skip it |
| Dex-Bot 🤖 | A small robot that tells me what needs attention | Turn on quiet mode |

Focus replaced an earlier CPU history page because the Mac mini page already shows CPU.

<figure class="narrow">
  <video controls muted playsinline preload="none" width="720" height="900" poster="/images/notes/pulsedeck/pages-poster.webp" aria-label="A thumb presses the MODE button and the screen steps through the clock, tasks, reminders, AI limits, Mac mini, focus timer, music, and Dex-Bot pages. No sound."><source src="/images/notes/pulsedeck/pages.mp4" type="video/mp4"></video>
  <figcaption>Going through the pages with MODE. A 12-second wait for the song is cut out.</figcaption>
</figure>

## Where the data comes from

The ESP32 keeps the time and reads the room sensor. The rest comes over Wi-Fi from a small Go program on my Mac mini. It fetches the weather, checks the Mac, asks Spotify or Apple Music what's playing, and reads tasks and reminders from a text file.

The AI limits come from [Tada](/notes/tada/), the menu bar app I made earlier this month. It could already print its numbers as text, so I didn't have to build that part again.

If the Mac is off, the clock and room temperature keep working while the other pages say they're offline and Dex-Bot goes to sleep.

<figure class="narrow">
  <img src="/images/notes/pulsedeck/dex-bot-asleep.webp" alt="The screen shows Dex-Bot with closed eyes and the words Solo clock mode." width="900" height="1200">
  <figcaption>Dex-Bot when the Mac is unreachable.</figcaption>
</figure>

## Bugs on the software side

If the Mac skips a song and its reply gets lost, the deck sends the request again, which in a simple version would skip two songs. Each press now carries its own ID so the Mac can tell a repeat from a new press.

A reminder with a mistyped year could also make the deck reject everything the Mac sent, including the weather. An agent caught that while testing the Mac program, before I ran into it.

The last one was on me. The music buttons kept saying `Not sent` because I'd restarted the old version of the program while the new one sat in the same folder under a slightly different name.

## What's left

- It needs a case. I sold my 3D printer 😅, so I'm looking at a clear plastic electronics box.
- The wires need replacing with shorter ones, which I've picked out.
- The room sensor can be off by about 2 °C, and I haven't compared it with another thermometer.
- It's been running for less than a day.

The code is private for now.

