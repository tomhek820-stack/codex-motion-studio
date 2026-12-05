# Studio-Grade Motion Graphics Production Rules for Codex

## 1. Skill & Reference Compliance
- Always read `.agents/skills/remotion-motion-graphics/SKILL.md`, `.agents/skills/remotion-motion-graphics/references/design-rules.md`, and `.agents/skills/remotion-motion-graphics/references/motion-patterns.md` before writing code.
- For Arabic text, read `.agents/skills/remotion-best-practices/remotion-markup/arabic-text.md` and enforce RTL layout (`dir="rtl"`) with `Cairo` or `IBM Plex Sans Arabic` via `@remotion/google-fonts`.
- Work completely offline without external paid API keys.

## 2. Beat-Synced Storytelling & 3D/Progressive Visuals
- **Sync Visuals to Narration Beats:** Structure scenes around the exact spoken sentences in `narration.txt` and `public/subtitles.srt`. Every visual metaphor must appear and animate at the exact moment the narrator speaks that concept.
- **3D & Progressive Vector Craft:** Use `@remotion/three` (`<ThreeCanvas>`) for true 3D objects, depth, lighting, and reflections alongside progressive SVG path drawing (`strokeDasharray`/`strokeDashoffset`) and internal secondary motion (data pulses, typing code, rotating gears, rising charts).
- **One Clear Focal Stage:** Keep one prominent, center-stage explanatory visual per spoken beat in the middle 60% of the canvas; smoothly morph or exit the previous visual as the next beat arrives. Never use platform emojis.

## 3. Continuous Cinematic World, Music Bed & Fast Captions
- Maintain one continuous 3D/parallax camera rig (smooth zoom/pan/micro-drift, depth-of-field blur, volumetric glow, film grain + vignette) so the entire video flows as one continuous film.
- Write clean spoken Arabic in `narration.txt` (GitHub Actions generates `public/voiceover.mp3` and 3-word-cue `public/subtitles.srt` via `edge-tts` `ar-SA-HamedNeural`). Load both defensively via `staticFile()` with `delayRender`/`continueRender` fallback.
- Synthesize both a subtle continuous ambient music bed (`public/sfx/ambient-bed.wav` — rhythmic low-pass synth pad/pulse) and transition SFX (`public/sfx/`) via Node.js, ducked cleanly under the voiceover.
- Render punchy, high-contrast 2-3 word RTL Arabic captions in the lower third with active pop animation synced to `subtitles.srt`.

## 4. Technical Contract
- Register the main composition in `src/Root.tsx` with ID `MainVideo`.
- Verify `npx tsc --noEmit` passes with zero errors before committing.
