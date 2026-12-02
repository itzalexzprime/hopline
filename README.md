# hopline

A one-button rhythm platformer with its own levels and a level editor.
It runs in a browser on computers and phones.

## Put it on GitHub Pages

1. Create a new repository on GitHub and upload everything in this folder.
2. In the repository, open Settings, then Pages.
3. Under "Build and deployment", choose "Deploy from a branch", pick `main` and `/ (root)`, and save.
4. After a minute or two the game is at `https://YOUR-NAME.github.io/REPOSITORY/`.

## Run it on your computer

Opening `index.html` directly does not work. With Node installed:

    npm start

Then open http://localhost:4173.

## Controls

| Action | Keys | Touch or mouse |
|---|---|---|
| Jump, fly, flip | Space, Up, W | tap or hold |
| Pause | Esc, P | Pause button |
| Practice checkpoint: set, remove | Z, X | buttons |
| Editor: draw, erase, move, turn | B, E, V, R | bottom bar; two fingers move |
| Editor: undo, redo | Ctrl+Z, Ctrl+Y | Undo, Redo |
| Editor: scroll, zoom | A, D, arrows, wheel; Ctrl+wheel | Move tool, Zoom buttons |

## Checking speed

Add `?fps` to the end of the address to see the frame rate and where the time goes while playing.

## Changing things

- Levels: `src/levels/`. After editing one, run `node tools/beatmap.js` to move the music's
  hits to the new jumps, then `npm test`.
- Physics numbers: `src/core/config.js`.
- Colours: `src/game/draw-objects.js` and `styles.css`.
- Songs: `src/game/songs.js`. Instruments: `src/game/synth.js` and `src/game/drums.js`.
  Last Ridge's song is kept apart in `lanterns.js` and `lanterns-synth.js`.
- Name and logo: `logo.svg`, `icon.svg`, `index.html`, `manifest.webmanifest`.
