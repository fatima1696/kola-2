#!/usr/bin/env python3
"""Build the narration for a lowpoly-world short: voice file + per-word timings.

Usage:
  python narrate.py script.txt --out public/voice.mp3 --words src/data/words.json \
      [--voice en-US-AndrewNeural] [--rate +10%] [--target-seconds 56] [--mock]

How it works
  1. Splits the script into sentences and speaks each one with edge-tts (free, no key),
     asking for WordBoundary events so every word gets a start/end time.
  2. Joins the sentences with designed gaps (longer before "But ..." and after the hook).
  3. Writes the joined audio (mp3) and words.json: [{"text","start","end"}, ...] in seconds.
  4. If the total length is more than 6% away from --target-seconds, re-speaks once with
     an adjusted --rate.

--mock produces silent audio with proportional word timings. It exists ONLY so the pipeline can be
tested offline; never ship a --mock render (the workflow and the sound check reject it).
"""
import argparse, asyncio, json, os, re, subprocess, sys, tempfile

GAP = 0.22          # seconds between sentences
GAP_HOOK = 0.45     # after the first sentence (the hook)
GAP_TURN = 0.55     # before a sentence that starts with "But"
SPW = 0.34          # mock seconds per word


def sentences(text):
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", text.strip()) if s.strip()]


def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", path], capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def silence(path, seconds):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                    "anullsrc=r=24000:cl=mono", "-t", f"{seconds:.3f}", path], check=True)


async def speak(sentence, path, voice, rate):
    import edge_tts
    comm = edge_tts.Communicate(sentence, voice, rate=rate, boundary="WordBoundary")
    words = []
    with open(path, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                st = ch["offset"] / 1e7
                words.append({"text": ch["text"], "start": st, "end": st + ch["duration"] / 1e7})
    if not words:
        raise RuntimeError("edge-tts returned no word timings; check the voice name and the edge-tts version")
    return words


def mock(sentence, path):
    toks = sentence.split()
    total = max(0.5, len(toks) * SPW)
    silence(path, total)
    return [{"text": w, "start": i * SPW, "end": (i + 1) * SPW} for i, w in enumerate(toks)]


def build(sents, voice, rate, use_mock, tmp):
    parts, words, t = [], [], 0.0
    for i, s in enumerate(sents):
        seg = os.path.join(tmp, f"s{i:03d}.mp3")
        w = mock(s, seg) if use_mock else asyncio.run(speak(s, seg, voice, rate))
        d = dur(seg)
        for x in w:
            words.append({"text": x["text"], "start": round(t + x["start"], 3),
                          "end": round(t + min(x["end"], d), 3)})
        parts.append(seg); t += d
        if i < len(sents) - 1:
            nxt = sents[i + 1]
            g = GAP_TURN if re.match(r"But\b", nxt) else (GAP_HOOK if i == 0 else GAP)
            gp = os.path.join(tmp, f"g{i:03d}.mp3"); silence(gp, g)
            parts.append(gp); t += g
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        for p in parts:
            f.write(f"file '{p}'\n")
    return lst, words, t


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script"); ap.add_argument("--out", default="public/voice.mp3")
    ap.add_argument("--words", default="src/data/words.json")
    ap.add_argument("--voice", default="en-US-AndrewNeural"); ap.add_argument("--rate", default="+10%")
    ap.add_argument("--target-seconds", type=float, default=0)
    ap.add_argument("--mock", action="store_true")
    a = ap.parse_args()
    sents = sentences(open(a.script, encoding="utf-8").read())
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    os.makedirs(os.path.dirname(a.words) or ".", exist_ok=True)
    rate = a.rate
    for attempt in range(2):
        with tempfile.TemporaryDirectory() as tmp:
            lst, words, total = build(sents, a.voice, rate, a.mock, tmp)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                            "-ar", "44100", "-ac", "1", "-b:a", "128k", a.out], check=True)
        if a.mock or not a.target_seconds or abs(total - a.target_seconds) / a.target_seconds <= 0.06 or attempt:
            break
        cur = int(rate.replace("%", "").replace("+", ""))
        new = cur + round((total / a.target_seconds - 1) * 100)
        rate = f"{max(-30, min(60, new)):+d}%"
        print(f"length {total:.1f}s vs target {a.target_seconds:.0f}s -> retry at rate {rate}")
    json.dump(words, open(a.words, "w"), indent=1)
    print(f"narration: {total:.1f}s, {len(words)} words -> {a.out}, {a.words}" + ("  [MOCK]" if a.mock else ""))


if __name__ == "__main__":
    main()
