# TASK: Convert this Remotion video from 2D (SVG, third-person) to 3D first-person POV

The video is "The Door" (~8 min 10 s, 1920x1080, 30 fps, 14,706 frames). It is a second-person horror story
("You wake up... you open a door..."). Right now every scene is drawn in 2D SVG and shows a cartoon character
(the protagonist) from the outside. The goal: **the viewer IS the protagonist** — a real 3D first-person (POV)
camera, built with three.js via `@remotion/three` (already in package.json; `three@0.169`, `@react-three/fiber@8.17`).

## Hard constraints — do NOT change
- `src/timeline.json` / `src/timeline.ts` (231 voice lines with exact start/end times, `lineAt(anchor)`).
- `public/voice/part1.mp3`, `part2.mp3` (the narration; the author recorded it) and the whole timing of the video (490.17 s).
- `src/audioPlan.ts` (48 sfx/music cues anchored to lines) and `public/sfx`, `public/music`.
- `src/Subtitles.tsx` (keep subtitles) and the end fade in `src/Video.tsx`.
- Same composition id `Main`, same size/fps. Every visual event must stay in sync with the narration lines.

## What to replace
`src/Video.tsx` builds `SCENES` from `src/scenes/part1..4.tsx` (54 scenes, listed in `SCENES.md` with start times).
Each scene is `{id, from: <anchor line text>, nth?, cut?, render(ctx) => <svg/>}` with `ctx.t`, `ctx.cue(lineText)`.
Keep that anchoring idea, but make each scene a 3D `<ThreeCanvas>` (from `@remotion/three`) world + first-person
camera path (position/rotation/FOV keyframed against `ctx.cue(...)` times). Reuse `src/lib.ts` helpers (`kf`, `kfe`, `ease`, `noise1`...).
The old art (`src/art/*`, `src/worlds.tsx`) is only a **reference for the look and story beats** — recreate in low-poly 3D.

## POV rules
- Camera = the protagonist's eyes: head bob while walking/running, breathing sway, FOV kick when running, shake on impacts.
- Show own hands/arms in frame when relevant (turning door handle, rubbing frozen handle, banging on door, petting the dog, hugging, hand passing through older self).
- No third-person view of the protagonist. The "older you" (in the park scene) is a separate 3D character; the kid too.
- Worlds to build: your bedroom (clock 03:17, door that wasn't there), future house (newer furniture), dark forest at night with wolves,
  snowstorm (heavy fog + particles, dog, footprints, white long-armed creature that grows to ~50 m, snowballs), empty 1971 house
  (calendar, no lights, window to black void), park with bench (older you + kid), red sky/disappearing sequence, door with "LIVES LEFT: 1/0",
  cardboard door blown by wind, door with "HOME", back-in-bed ending, door gone. See `SCENES.md` and the script in `src/timeline.json`.
- Mood: dark horror, low-poly/stylized is fine; fog, vignette, film grain, flashlight-less darkness with practical lights (clock glow, moon).
- Keep the pacing/emotion of each line; do not drop scenes or reorder the story.

## Technical notes
- Remotion 4.0.250. `ThreeCanvas` needs `width/height`; do not use `useFrame` for animation — drive everything from `useCurrentFrame()`.
- Rendering uses GPU-less Chromium in some environments (SwiftShader) → keep geometry light, avoid heavy shadows/post-processing,
  prefer fog + baked-looking materials. Test with: `npx remotion still src/index.ts Main out/f.png --frame=300`.
- Render a full video: `npx remotion render src/index.ts Main out/video.mp4` (long; GitHub Actions workflow is in `.github/workflows/render.yml`).
- The Chromium path in some sandboxes: `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
- Fonts (Anton, Poppins) are loaded in `src/Video.tsx`.

## Suggested order of work
1. Make a 15-second POV test: scenes 1–4 (wake → door appears → walk and turn handle → future house) with a real 3D bedroom. Show it to the author.
2. After approval, build the remaining worlds and scenes in order of `SCENES.md`.
3. Check each scene with stills at its start/middle/end frames before moving on.
