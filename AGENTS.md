# Video Production Instructions for Codex

- Always read `.agents/skills/remotion-motion-graphics/SKILL.md` and the skills in `.agents/skills/` before writing any Remotion code.
- Work completely offline without any external API keys (no ElevenLabs, Pexels, OpenAI, or Replicate calls).
- Use springs, bezier easing, staggered choreography, layered backgrounds, color grading, film grain, and assets in `public/` if present.
- Synthesize local `.wav` sound effects into `public/sfx/` with Node.js when audio is needed.
- Register the main composition in `src/Root.tsx` with ID `MainVideo`.
- Ensure TypeScript compiles cleanly (`npx tsc --noEmit`) before committing.
