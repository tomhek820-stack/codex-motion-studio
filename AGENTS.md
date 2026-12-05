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

## 5. Word-Triggered Brand Icons & Multi-Animation Variety
- Whenever `narration.txt` mentions specific tools, brands, or concepts (e.g., ChatGPT, Claude, Gemini, Python, TypeScript, GitHub, AI, mobile, cloud), render a crisp custom vector SVG icon/badge for each item.
- **Exact Speech Sync:** Write a helper that searches `public/subtitles.srt` cues for each keyword (with clean fallback frame estimates) so every icon/illustration triggers at the exact millisecond its name is spoken.
- **Distinct Entrance Choreography:** Never reuse the exact same animation for consecutive icons. Vary entrances deliberately (e.g., spiral-rotate + scale for ChatGPT, elastic side-slide + tilt for Claude, star-burst pop for Gemini, card-flip for code tools, path-draw for diagrams) and arrange them cleanly without overlap.

## 6. Official Icon, Shape & Reactive Storytelling Libraries
- **Real Brand Logos (`simple-icons`):** Import exact official brand SVG paths from `simple-icons` (e.g., OpenAI/ChatGPT, Anthropic/Claude, Google Gemini, GitHub, Python, TypeScript, React) instead of approximating logos by hand.
- **Clean UI/Tech Icons (`lucide-react`):** Use `lucide-react` icons for devices, clouds, terminals, charts, rockets, sparks, and UI indicators.
- **Animated Geometric Shapes & Morphing (`@remotion/shapes` & `@remotion/paths`):** Use `@remotion/shapes` (`Circle`, `Rect`, `Triangle`, `Star`, `Polygon`, `Pie`) and `@remotion/paths` (`evolvePath` for progressive stroke drawing, `interpolatePath` for morphing one shape into another) synced to narration beats.
- **Reactive Scene Atmosphere (Pattern Interrupts):** Shift the scene's accent glow/color palette and apply a subtle punch-in camera zoom (`1.0 -> 1.12`) whenever a key tool or concept is spoken in `subtitles.srt`.
- **Natural Arabic Pronunciation:** In `narration.txt`, write foreign brand names phonetically in Arabic (e.g., "شات جي بي تي", "كلود", "جيميناي", "جيت هب") so `edge-tts` pronounces them naturally, while displaying the official English names and logos on screen.
