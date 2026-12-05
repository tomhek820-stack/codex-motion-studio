# Studio-Grade Motion Graphics Production Rules for Codex

## 1. Skill & Reference Compliance
- Always read `.agents/skills/remotion-motion-graphics/SKILL.md`, `.agents/skills/remotion-motion-graphics/references/design-rules.md`, and `.agents/skills/remotion-motion-graphics/references/motion-patterns.md` before writing code.
- For Arabic text, read `.agents/skills/remotion-best-practices/remotion-markup/arabic-text.md` and enforce RTL layout (`dir="rtl"`) with `Cairo` or `IBM Plex Sans Arabic` via `@remotion/google-fonts`.
- Work completely offline without external paid API keys.

## 2. Beat-Synced Storytelling & Progressive Visuals (Core Craft)
- **Sync Visuals to Narration Beats:** Structure scenes around the exact spoken sentences in `narration.txt` (and parse `public/subtitles.srt` timestamps at runtime). Every visual metaphor must appear and animate at the exact moment the narrator speaks that concept.
- **Draw Shapes Progressively (Not Static Stickers):** Never just fade in a pre-built icon and float it. Animate SVG `strokeDasharray`/`strokeDashoffset` to draw lines, circuits, arrows, and charts in real time, then animate internal secondary motion (data pulses traveling along paths, typing code lines, rotating interlocking gears, rising bars).
- **One Clear Focal Stage:** Keep one prominent, center-stage explanatory visual per spoken beat in the middle 60% of the canvas; smoothly morph or exit the previous visual as the next beat arrives. Never clutter the screen or use platform emojis.

## 3. Continuous Cinematic World & Audio
- Maintain one continuous 3D/parallax camera rig (smooth zoom/pan/micro-drift, depth-of-field background blur, volumetric glow, subtle film grain + vignette) so the entire video flows as one continuous film rather than disconnected clips.
- Write clean spoken Arabic in `narration.txt` (GitHub Actions generates `public/voiceover.mp3` and `public/subtitles.srt` via `edge-tts` `ar-SA-HamedNeural`). Load both defensively via `staticFile()` with `delayRender`/`continueRender` fallback.
- Synthesize subtle WAV SFX (`public/sfx/`) via Node.js synced to beat transitions and path completions, ducked -14dB under the voiceover.
- Render dynamic RTL Arabic captions in the lower third synced to `subtitles.srt`.

## 4. Technical Contract
- Register the main composition in `src/Root.tsx` with ID `MainVideo`.
- Verify `npx tsc --noEmit` passes with zero errors before committing.
