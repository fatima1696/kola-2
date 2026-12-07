#!/usr/bin/env python3
"""Turn word timings into the caption/callout/chip data the Remotion components read.

Usage:
  python make_captions.py src/data/words.json --callouts src/data/callouts.json \
      --title "HOW THE HOOVER DAM WAS BUILT" --out src/data/captions.json

callouts.json (written by Claude from the beat sheet), one entry per pop-up number:
  [{"match": "1931", "text": "1931", "color": "yellow"},
   {"match": "twenty", "occurrence": 1, "text": "120°F", "color": "orange"}]
  match = the spoken word that triggers it (letters only, case-insensitive); occurrence is 1-based.
  color = yellow | white | orange.

Output: {"duration", "title", "chunks":[{"start","end","words":[...],"hi":i}], "callouts":[{"start","end","text","color"}]}
"""
import argparse, json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from caption_chunks import chunks, highlight  # noqa: E402

CALLOUT_HOLD = 1.6
CHIP_HOLD = 4.0


def norm(w):
    return re.sub(r"[^\w°]", "", w).lower()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words"); ap.add_argument("--callouts"); ap.add_argument("--title", default="")
    ap.add_argument("--out", default="src/data/captions.json"); ap.add_argument("--tail", type=float, default=0.8)
    a = ap.parse_args()
    words = json.load(open(a.words))
    sents, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?]$", w["text"]):
            sents.append(cur); cur = []
    if cur:
        sents.append(cur)
    out = []
    for s in sents:
        for ch in chunks(s, 4):
            out.append({"start": ch[0]["start"], "end": ch[-1]["end"],
                        "words": [w["text"].upper() for w in ch], "hi": highlight(ch)})
    for i, c in enumerate(out):  # hold each chunk until the next one starts (no flicker gaps under 0.35 s)
        if i + 1 < len(out) and out[i + 1]["start"] - c["end"] < 0.35:
            c["end"] = out[i + 1]["start"]
    callouts = []
    if a.callouts:
        for c in json.load(open(a.callouts)):
            seen = 0
            for w in words:
                if norm(w["text"]) == norm(c["match"]):
                    seen += 1
                    if seen == c.get("occurrence", 1):
                        callouts.append({"start": round(max(0, w["start"] - 0.05), 3),
                                         "end": round(w["start"] + CALLOUT_HOLD, 3),
                                         "text": c["text"], "color": c.get("color", "yellow")})
                        break
            else:
                print(f"WARN: callout match '{c['match']}' not found in narration", file=sys.stderr)
    data = {"duration": round(words[-1]["end"] + a.tail, 3), "title": a.title.upper(),
            "chipEnd": CHIP_HOLD, "chunks": out, "callouts": callouts}
    os.makedirs(os.path.dirname(a.out) or ".", exist_ok=True)
    json.dump(data, open(a.out, "w"), indent=1, ensure_ascii=False)
    print(f"{len(out)} caption chunks, {len(callouts)} callouts, {data['duration']}s -> {a.out}")


if __name__ == "__main__":
    main()
