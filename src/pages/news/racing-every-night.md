---
layout: ../../layouts/NewsPost.astro
title: "Every night Raven races Wine and Soda"
description: "I gave Raven two opponents and a stopwatch, then spent three days staring at milliseconds. Here's what came out, with charts."
date: "2026-12-29"
lang: "en"
---

So, I did a thing. Every night, right after the nightly build, a machine takes Raven, Wine and Soda (the Wine we make for Bottles), three ways to run Windows programs on Linux, and makes them do the same stuff: install some programs, open them, draw frames, create files, wake up threads. Then it tells me who was faster and by how much.

I thought it would be a nice chart to look at every now and then. It turned into three days of me staring at milliseconds, lol.

## Click, window

Let's start with the one you can feel, how long it takes from starting a program to seeing its window:

<figure class="speed-chart">
<figcaption><strong>Time until the window shows up</strong><span>Shorter is better</span></figcaption>
<div class="speed-group"><p class="speed-name">Notepad++</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 30.9%"></span><span class="speed-value">0.41 s</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 96.1%"></span><span class="speed-value">1.27 s</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 100.0%"></span><span class="speed-value">1.32 s</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">7-Zip</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 8.4%"></span><span class="speed-value">0.11 s</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 61.0%"></span><span class="speed-value">0.81 s</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 64.4%"></span><span class="speed-value">0.85 s</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">WinMerge</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 10.0%"></span><span class="speed-value">0.13 s</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 58.9%"></span><span class="speed-value">0.78 s</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 63.9%"></span><span class="speed-value">0.85 s</span></dd></div>
</dl></div>
</figure>

7-Zip and WinMerge are there in about a tenth of a second, which is more or less when your finger leaves the mouse button :D

And Notepad++, my old friend, the first program with a window I ever tried on Raven, the one that showed literally nothing back then.. opens in 0.41 seconds now 👀

## Three days of silly things

This is Raven against itself, on the same kind of machine, when I started and now:

<figure class="speed-chart">
<figcaption><strong>Raven three days ago and now</strong><span>Shorter is better</span></figcaption>
<div class="speed-group"><p class="speed-name">Installing WinMerge</p><dl>
<div class="speed-row before"><dt>Before</dt><dd><span class="speed-bar" style="--size: 100.0%"></span><span class="speed-value">5.83 s</span></dd></div>
<div class="speed-row raven"><dt>Now</dt><dd><span class="speed-bar" style="--size: 33.6%"></span><span class="speed-value">1.96 s</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">Installing Notepad++</p><dl>
<div class="speed-row before"><dt>Before</dt><dd><span class="speed-bar" style="--size: 34.6%"></span><span class="speed-value">2.02 s</span></dd></div>
<div class="speed-row raven"><dt>Now</dt><dd><span class="speed-bar" style="--size: 22.1%"></span><span class="speed-value">1.29 s</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">Installing 7-Zip</p><dl>
<div class="speed-row before"><dt>Before</dt><dd><span class="speed-bar" style="--size: 10.3%"></span><span class="speed-value">0.60 s</span></dd></div>
<div class="speed-row raven"><dt>Now</dt><dd><span class="speed-bar" style="--size: 4.6%"></span><span class="speed-value">0.27 s</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">Opening Notepad++</p><dl>
<div class="speed-row before"><dt>Before</dt><dd><span class="speed-bar" style="--size: 13.7%"></span><span class="speed-value">0.80 s</span></dd></div>
<div class="speed-row raven"><dt>Now</dt><dd><span class="speed-bar" style="--size: 7.0%"></span><span class="speed-value">0.41 s</span></dd></div>
</dl></div>
</figure>

I'd love to tell you I found some genius trick, but most of it was Raven doing silly things that nobody had ever timed. Some of my favourites:

- every time a thread ended, Raven went to read the clipboard from disk. Even if the program had never touched the clipboard. Why? Great question, ask the me of some weeks ago
- every program opened all the fonts installed on your computer, one by one, just to know what was there. Now there's an index, like in books, what an invention
- to find one small XML inside a program, it read all of its resources, icons and translations included
- to know what your screen can do, it looked for the same screen 128 times in a row (it was always there)
- after every answer it kept staring at the program in case it wanted something else, you know, like that waiter who doesn't leave your table

Each one of these is nothing, a few milliseconds at most, but a program goes through all of them before it shows you anything.

The WinMerge installer deserves its own mention, 5.8 seconds down to 2. It has a licence to show you, and Raven was making the same font again for every piece of that text, and measuring the same letters again and again. For a text that nobody reads, lol.

## Frames

In [the last post](/news/vulkan-in-process/) I told you that the graphics driver now runs right inside the Windows program, and that I didn't have numbers for it yet. Now I do:

<figure class="speed-chart">
<figcaption><strong>Frames per second</strong><span>Longer is better</span></figcaption>
<div class="speed-group"><p class="speed-name">Direct3D 12 scene</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 86.5%"></span><span class="speed-value">147 fps</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 45.9%"></span><span class="speed-value">78 fps</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 45.9%"></span><span class="speed-value">78 fps</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">ClassiCube</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 51.2%"></span><span class="speed-value">87 fps</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 40.6%"></span><span class="speed-value">69 fps</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 45.9%"></span><span class="speed-value">78 fps</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">Direct3D 11 scene</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 99.4%"></span><span class="speed-value">169 fps</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 100.0%"></span><span class="speed-value">170 fps</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 100.0%"></span><span class="speed-value">170 fps</span></dd></div>
</dl></div>
<div class="speed-group"><p class="speed-name">Direct3D 9 scene</p><dl>
<div class="speed-row raven"><dt>Raven</dt><dd><span class="speed-bar" style="--size: 83.5%"></span><span class="speed-value">142 fps</span></dd></div>
<div class="speed-row other"><dt>Wine</dt><dd><span class="speed-bar" style="--size: 84.1%"></span><span class="speed-value">143 fps</span></dd></div>
<div class="speed-row other"><dt>Soda</dt><dd><span class="speed-bar" style="--size: 84.1%"></span><span class="speed-value">143 fps</span></dd></div>
</dl></div>
</figure>

The three scenes are small tests I wrote to keep Direct3D busy the way a game does, ClassiCube is a real game. There's no graphics card in those machines, so the processor draws everything, for all three of them.

Direct3D 12 is the one that made me happy: it was at 56 fps three days ago and now it's at 147. Raven was painting every finished frame onto the window with a shader, as if it had to be resized, when it was already the right size and only had to be copied. One tiny condition. I love and hate these at the same time.

Direct3D 9 and 11 are a photo finish, and there's a story behind it. I found the same useless painting inside DXVK, the library that all three use for those, so I fixed it there and gave the fixed one to everybody. Raven went from 92 to 169 fps in the Direct3D 11 scene, and Wine and Soda flew too, lol. While I was at it I also noticed that the screen of my race was a bit too short for the window of the scenes: Wine and Soda were squeezing every single frame to make it fit, Raven wasn't. Now the screen is bigger and everybody runs on the same track.

## The small stuff

These are the things a program does thousands of times without telling you:

| | Raven | Wine | Soda |
| --- | ---: | ---: | ---: |
| Create a file | 0.12 ms | 1.02 ms | 1.00 ms |
| Create a window | 0.36 ms | 1.28 ms | 1.58 ms |
| Wake another thread and get woken back | 1.6 µs | 17.6 µs | 17.4 µs |
| Send a message to another thread's window | 43 µs | 112 µs | 110 µs |
| Read a value from the registry | 5 µs | 24 µs | 22 µs |

The threads one was at almost 18 µs when I started. Two threads that keep waking each other up now stay awake for a moment instead of going to sleep every single time, which, come to think of it, is how I work too.

And since we are here, memory: Notepad++ takes 123 MiB on Raven, 184 on Wine and 150 on Soda. 7-Zip takes 74, 164 and 129.

## What's next

An installer like the one of WinMerge starts nine small programs, one after the other, and Raven gets itself ready from scratch for each of them. I had this great idea of keeping one already up, with its coffee, waiting for whatever comes next. I built it, I timed it, and it was exactly as fast as before, lol. So that one is in the drawer, and I'm back to hunting milliseconds the old way, starting from Direct3D 12 and the installers.

If you want to try all this, it's in the [nightly](https://github.com/mirkobrombin/raven/releases/tag/nightly), and the races are [here](https://github.com/mirkobrombin/raven/actions/workflows/nightly.yml), with every single number. All the ones in this post come from machines with the same processor, an AMD EPYC 7763, and each is the middle one of its runs.

And if you have a program that still feels slow, open an issue and tell me which one. I have a stopwatch now and I'm not afraid to use it, lol.

_Mirko_
