# Hopline: design

Date: 2026-12-02. Status: waiting for approval.

## What it is and why

A one-button rhythm platformer in the style of Geometry Dash, with its own name, logo, art,
levels and sound. It is for your friends and for anyone who finds it on GitHub Pages.
"Hopline" is a working name.

**Goals**
- Opens from a link and plays well on a phone and a computer.
- Jumps feel the same on every device.
- Anyone can build a level and send it to a friend as a link.

**Not in the first version:** accounts, online level list, leaderboards, icon unlocks,
level triggers or moving objects, imported music.

**It fails if:** a death feels unfair, the editor is painful on a phone, or it looks like
a neon "AI" template or a copy of Geometry Dash.

## Look (option C, "Field")

| Role | Colour |
|---|---|
| Sky | `#CBD3C4` |
| Ground | `#AFBBA7` |
| Ink: text, outlines, spikes, saws | `#263229` |
| Blocks | `#63755F` |
| Accent: your cube, pads, orbs, portals | `#DDA83F`, always outlined in ink |

- Font: Atkinson Hyperlegible, with a system sans-serif fallback.
- Flat shapes. No glow, gradients or neon.
- Logo: the word `hopline` in lower case over the line of a hop.
- Signature: the player leaves a smooth ribbon behind (the cube only while in the air).
- Deadly things are always solid ink. This offsets the option's weak point (obstacles
  standing out less).
- Pad, orb and portal types differ by shape or symbol, not only by colour.

## Play

**Modes**

| Mode | Press or hold does |
|---|---|
| Cube | jumps; holding jumps again on landing |
| Ship | holding flies up, releasing falls |
| Ball | flips gravity while on a surface |
| Wave | holding goes diagonally up, releasing diagonally down |

**Objects:** block, half block, spike, small spike, saw, jump pads (normal, low, gravity),
jump orbs (normal, low, gravity), mode portals, gravity portals, speed portals
(slow, normal, fast), finish line.

**Physics:** written from scratch. Distances are in blocks. The simulation runs in fixed
240 Hz steps, separate from drawing. Deadly hitboxes are smaller than the drawn shapes.
Ship and wave play inside a corridor 10 blocks high.

**Flow:** menu, level list, play. A death restarts after a short pause. There is a progress
bar, attempt counter, best percentage, pause, and practice mode with checkpoints
(automatic, plus place and remove buttons).

**Levels:** eight of ours (easy to expert), each about 30 to 60 seconds.

**Sound:** eight songs of our own, one per level, each in its own style, and the effects are made in the browser with Web Audio. A song follows
the level, so a checkpoint or resume picks it up at the same spot. There is a mute button. In built-in levels the song adds a hit on
each jump, in its own instruments.

## Level editor

- Grid placing, object palette, erase, rotate, pan, zoom, undo and redo.
- Playtest from the start or from the part on screen.
- Several saved levels, kept in the browser.
- Share as a link or a text code; opening a link offers to play or edit it.
- Shared codes are checked before loading (known objects only, at most 3000 objects,
  at most 1000 blocks long).
- A level does not have to be beaten before it can be shared.

## Phones

- The same website, not a separate app.
- Tap or hold anywhere to play. No page zoom or scrolling while playing.
- Landscape is expected; portrait shows a "turn your phone" message.
- Editor: bottom toolbar, tap to place, separate pan tool, two-finger pan.
- Can be added to the home screen. It does not work offline.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **Plain JavaScript and canvas (chosen)** | no build step, tiny download, full control of physics; more code to write ourselves |
| Phaser game library | quicker drawing and input; a large dependency, and its physics would be bypassed anyway |
| Godot web export | has an editor and engine; heavy download and weaker on phones |

## Building and checking

- Static files with relative paths, so it works at `username.github.io/repo-name/`.
- Running locally needs a small web server; opening `index.html` directly will not work.
- Automated tests (`node --test`) cover physics, level codes, and prove that each included
  level can be finished.
- Played through in a browser at desktop and phone sizes. A real phone is yours to test.
- Publishing to GitHub happens only when you say so.

## Left to the builder

Exact physics numbers, level layouts, screen layouts within the look above, file structure
and sound design.
