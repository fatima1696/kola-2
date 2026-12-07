# lowpoly-world-short project

1. `script.txt` - the narration, spelled for a voice (numbers as words).
2. `callouts.json` - pop-up numbers: `[{"match":"1931","text":"1931","color":"yellow"}]` (see scripts/make_captions.py).
3. Narration + captions (done by the workflow, or locally):
   ```
   pip install edge-tts
   python scripts/narrate.py script.txt --out public/voice.mp3 --words src/data/words.json --target-seconds 56
   python scripts/make_captions.py src/data/words.json --callouts callouts.json --title "HOW THE X WAS BUILT" --out src/data/captions.json
   ```
4. `npm install`, `npm run dev` to preview, `npm run render` to make `out/video.mp4` with the voice inside.
5. Replace `src/World.tsx` with the topic's low-poly world.

Copy `scripts/` from the skill next to `src/`. Status: written to the skill's specs but the render itself has not been run in the skill's build sandbox (no network there); the first GitHub run is the first real test.
