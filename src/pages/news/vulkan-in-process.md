---
layout: ../../layouts/NewsPost.astro
title: "Vulkan now runs in-process"
description: "Vulkan calls go straight to the driver now, no bridge in the middle, what that broke along the way, plus VST 3 hosting and a WinRT audio endpoint fixed."
date: "2026-12-16"
lang: "en"
---

Since the beginning, a Windows program's Vulkan calls went to a separate process, Raven's own bridge, which held the real driver and the real device and translated every call back and forth: make this image over there, copy these bytes over here, here's your fence back. It's the same shape as the rest of Raven's API surface, and it's correct, because the bridge never has to trust the guest with anything it touches.

It's also one more hop on every call a program makes, and a game makes a lot of them.

## Moving the driver in

So the driver loads inside the guest's own process now. `vkCreateDevice`, `vkCmdDraw`, all of it goes straight to the real driver, same address space, no bridge, no copy. Raven still keeps its own swap chain: the program's images are allocated with memory the runtime can also map, so presenting a frame is a blit, not a trip through another process. `RAVEN_VULKAN_INPROCESS=0` still gives you the old bridge, if you want to compare the two or if something on your setup doesn't like the new path.

Getting a driver to load and run inside a sandboxed guest process needed real foundations first: a glibc bootstrap living in there, `dlopen` actually working, Landlock rules that let the driver open what it needs and not a byte more. None of that shows up in a screenshot. With this kind of change, success mostly looks like nothing happening at all, which is exactly what I was hoping for.

## What it broke on the way in

I merged the branch and ran the suite, and I almost regretted looking: 8 real failures, not flakes.

Three of them turned out to be the same bug. A test fence that was never destroyed, so the validation layer, correctly, screamed at me on every device teardown the moment I finally ran these tests for real. Copy-paste strikes again, I guess.

Another one was on me too: the window's real swap chain was picking its colour space from the driver's own format list by matching on pixel format alone, so it happily grabbed `VK_COLOR_SPACE_PASS_THROUGH_EXT` because it came attached to the format it wanted, never mind that nobody had enabled the extension that colour space needs.

The more interesting failures weren't bugs in Vulkan at all, they were tests of the bridge's own bookkeeping: how many descriptor sets it keeps track of at once, whether a call got answered off to the side instead of through the service queue, how many bytes it copied across a shared memory page. None of that exists once there's no bridge in the middle, so those tests now ask for the bridge explicitly, instead of quietly assuming it's still there to measure.

And one I can't fix tonight: sharing a D3D11 texture between two devices goes through `CreateSharedHandle`, which wants a real Win32 handle, which needs `VK_KHR_external_memory_win32`, an extension no Linux driver has, because there's no such thing as a Win32 handle on Linux. That one stays on the bridge until Raven has its own NT handle backed by an exported memory file descriptor instead. It's solvable, I just didn't solve it tonight, so for now it's a limitation I know about and can point to, rather than something that would've quietly broken for whoever hit it first.

## What else changed

I won't list every commit since the last post, there were over a thousand of them, but here's what matters if you're trying Raven.

### New

- Vulkan running **in-process** by default, the subject of this whole post.
- Windows **VST 3 plugins** run under Raven as bridged plugins, with the editor showing inside a Linux host's own window, on X11 or Wayland, and edits going both ways in real time.
- A big part of the **Windows Runtime** got wider: storage and the file pickers, popups and toast notifications, the clipboard, property sets and `PropertyValue` boxing, cryptography, globalization, a real `ThreadPool`. Packaged WinRT apps now run in their own core window.
- Printers and COM ports, so point-of-sale programs can print a receipt or read a scale.
- The rest of an OpenGL 3.3 compatibility context.

### Fixed

- A WinRT audio endpoint, `ActivateAudioInterfaceAsync`, that someone sent a pull request for. It ended up rewritten rather than merged as-is, after I spent a while chasing a test that kept failing for a reason I couldn't see anywhere in the logs, until I noticed its own output wasn't reaching the console in the first place.
- The eight Vulkan test failures above.

## Try it

Same nightly as always, built fresh from `main` every night:

```sh
curl -LO https://github.com/mirkobrombin/raven/releases/download/nightly/raven-nightly-linux-x86_64.tar.gz
tar -xzf raven-nightly-linux-x86_64.tar.gz
./runtime/raven --run-process --execution=native --desktop=wayland /path/to/program.exe
```

I don't have real numbers for in-process Vulkan yet. It landed a few hours before this post and I'd rather measure it properly than guess at it here. If you try a game or anything Vulkan-heavy on this build, open an issue either way, especially if something got worse for you: this is exactly the kind of change where one GPU vendor is thrilled and another one is confused.

## Thanks

To whoever sent that WinRT audio pull request, sorry it went in looking different from what you wrote, the intent behind it was right, and it's what pushed me to actually finish the feature. And as always, thanks to everyone filing issues with the exact point where things broke. Keep them coming.

_Mirko_
