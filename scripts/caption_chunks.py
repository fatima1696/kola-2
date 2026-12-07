#!/usr/bin/env python3
"""Preview caption chunks for the lowpoly-world-shorts style.

Usage: python caption_chunks.py script.txt [--wpm 170] [--max 4]
Splits narration into 2-4 word chunks (breaking at punctuation first), picks one
suggested highlight word per chunk (longest non-stopword), and prints estimated
timings. Warns on chunks over --max words, scripts far from the 150-165 word
target, and a missing 'But' turn.
"""
import re, sys, argparse

STOP = set("a an the of in on to and or but so as it its is was were are be by for at with from that this then than their they them he she his her we you i because about almost started only even still found down inside scientists expected reached became too see turned kept already shown deep instead yet just also very more most into over under while after before which what when how not no".split())

def chunks(sentence, mx=4):
    """Group a sentence (str) or a list of word objects/strings into 2-4 word chunks."""
    words = sentence.split() if isinstance(sentence, str) else list(sentence)
    out, cur = [], []
    for w in words:
        cur.append(w)
        t = w if isinstance(w, str) else w["text"]
        if len(cur) >= 3 or (len(cur) >= 2 and t.endswith((",", ";", ".", "?", "!"))):
            out.append(cur); cur = []
    if cur:
        if out and len(cur) == 1 and len(out[-1]) < mx:
            out[-1] += cur
        else:
            out.append(cur)
    return out

def highlight(ch):
    best, bi = -1, 0
    for i, w in enumerate(ch):
        w = w if isinstance(w, str) else w["text"]
        c = re.sub(r"[^\w°+]", "", w).lower()
        score = 0 if c in STOP else len(c) + (5 if re.search(r"\d", c) else 0)
        if score > best:
            best, bi = score, i
    return bi

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("path"); ap.add_argument("--wpm", type=float, default=170)
    ap.add_argument("--max", type=int, default=4)
    a = ap.parse_args()
    text = open(a.path, encoding="utf-8").read().strip()
    sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", text) if s.strip()]
    total = len(text.split())
    spw = 60.0 / a.wpm
    t = 0.0
    for s in sents:
        for ch in chunks(s, a.max):
            hi = highlight(ch)
            shown = " ".join(w.upper() if i != hi else f"[{w.upper()}]" for i, w in enumerate(ch))
            flag = "  <-- too long" if len(ch) > a.max else ""
            print(f"{t:5.1f}s  {shown}{flag}")
            t += len(ch) * spw
    print(f"\nwords: {total}  est. length: {total*spw:.0f}s at {a.wpm:.0f} wpm")
    if not 145 <= total <= 170:
        print("WARN: aim for 150-165 words for about 56 s")
    if not re.search(r"\bBut\b", text):
        print("WARN: no 'But there was a problem' turn")
    if not sents or len(sents[0].split()) > 9:
        print("WARN: hook sentence should be 5-8 words")

if __name__ == "__main__":
    main()
