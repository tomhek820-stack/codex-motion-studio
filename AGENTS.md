# Video Production & Art Direction Rules for Codex

## 1. Skill & Reference Compliance
- Always read `.agents/skills/remotion-motion-graphics/SKILL.md`, `.agents/skills/remotion-motion-graphics/references/design-rules.md`, and `.agents/skills/remotion-motion-graphics/references/motion-patterns.md` before writing code.
- If the video contains Arabic text, read `.agents/skills/remotion-best-practices/remotion-markup/arabic-text.md` and enforce proper RTL layout (`dir="rtl"`) and Arabic Google Fonts (`Cairo`, `Tajawal`, or `IBM Plex Sans Arabic`).
- Work completely offline without any external API keys (no ElevenLabs, Pexels, OpenAI, or Replicate calls).

## 2. Dynamic Art Direction Per Video
Before building scenes, adapt the entire visual language to match the prompt's topic, mood, and audience:
- **Color & Atmosphere:** Define a bespoke theme object (background gradient mesh, primary/accent colors, lighting, color grade, and subtle film grain/vignette).
- **Custom SVG Icons & Illustrations:** Never use platform emojis as icons. Draw crisp, bespoke SVG icons, geometric shapes, UI mockups, animated charts, and multi-layered vector illustrations tailored to the exact story of each scene.
- **Bespoke Motion & Transitions:** Match easing and physics to the tone (snappy springs for tech/promos, smooth Bezier curves for storytelling/explainers). Combine 3-property entrances (opacity + translate + scale), staggered choreography (3-6 frame offsets), continuous micro-motion on idle elements, and `@remotion/transitions` (`slide`, `wipe`, `fade`, `flip`, or custom masked reveals) between scenes.
- **Procedural Audio (No API):** Synthesize context-appropriate `.wav` sound effects (whoosh, pop, click, bass impact, ambient chime) into `public/sfx/` via a Node.js script and sync them to key transitions and reveals.

## 3. Technical & Build Contract
- Register the main composition in `src/Root.tsx` with ID `MainVideo` (matching the requested aspect ratio: `1920x1080` landscape or `1080x1920` vertical, at `30` or `60` fps).
- Run `npx tsc --noEmit` to verify there are zero TypeScript errors before finishing.
