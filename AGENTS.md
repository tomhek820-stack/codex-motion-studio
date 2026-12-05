# Video Production & Art Direction Rules for Codex

## 1. Skill & Reference Compliance
- Always read `.agents/skills/remotion-motion-graphics/SKILL.md`, `.agents/skills/remotion-motion-graphics/references/design-rules.md`, and `.agents/skills/remotion-motion-graphics/references/motion-patterns.md` before writing code.
- If the video contains Arabic text, read `.agents/skills/remotion-best-practices/remotion-markup/arabic-text.md` and enforce proper RTL layout (`dir="rtl"`) and Arabic Google Fonts (`Cairo`, `Tajawal`, or `IBM Plex Sans Arabic`).
- Work completely offline without any external paid API keys.

## 2. Continuous Cinematic Realism (No Disconnected Clips)
- Build one cohesive, continuous 3D/parallax world instead of isolated slides or abrupt cuts.
- Maintain a persistent camera rig across the entire video (subtle continuous zoom, drift, parallax depth layers, depth-of-field blur on background elements, volumetric lighting, light leaks, and subtle film grain + vignette).
- Use seamless shared-element handoffs and smooth morphing/cross-dissolve transitions so scenes flow organically into one another.
- Never use platform emojis as icons; draw crisp bespoke SVG icons, UI mockups, and multi-layered vector illustrations.

## 3. Voiceover & Synced Arabic Subtitles
- Write the clean spoken Arabic script (plain text with natural punctuation, no Markdown or emojis) into `narration.txt` at the repo root. GitHub Actions automatically converts `narration.txt` into `public/voiceover.mp3` and `public/subtitles.srt` using `edge-tts` (`ar-SA-HamedNeural`).
- Note that `public/voiceover.mp3` and `public/subtitles.srt` are generated at CI build time, so load them defensively in Remotion via `staticFile("voiceover.mp3")` and `staticFile("subtitles.srt")` (parsing SRT timestamps with `delayRender`/`continueRender`, and falling back gracefully if absent during `tsc`).
- Render dynamic, high-contrast RTL Arabic captions at the lower third synced to `subtitles.srt`, and duck background SFX volume under the voiceover.

## 4. Technical Contract
- Register the main composition in `src/Root.tsx` with ID `MainVideo`.
- Run `npx tsc --noEmit` to verify zero TypeScript errors before committing.
