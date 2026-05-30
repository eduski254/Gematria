# Gematria Calculator

A sleek, fully interactive gematria calculator that runs entirely in the
browser. Type a word or phrase and watch its numerical value update live
across multiple ciphers, with a per-letter breakdown.

![Plain HTML/CSS/JS — no build step, no dependencies](https://img.shields.io/badge/stack-vanilla%20JS-8b7bff)

## Features

- **Live calculation** as you type — no buttons needed.
- **Six ciphers** computed simultaneously:
  | Cipher | Rule |
  | --- | --- |
  | English Ordinal | `A=1 … Z=26` |
  | Full Reduction (Pythagorean) | digits reduced to `1–9` |
  | Reverse Ordinal | `A=26 … Z=1` |
  | Reverse Reduction | reverse, reduced to `1–9` |
  | Jewish / Latin | `1–9`, then tens, then hundreds |
  | English Sumerian | Ordinal × 6 |
- **Letter-by-letter breakdown** with a running total and digital root,
  switchable between ciphers.
- **Sleek UI** — animated aurora background, glassmorphism cards, value
  pop animations, responsive layout, example chips.
- **Zero dependencies / zero build** — just static files.

## Run it

Open `index.html` in any modern browser. That's it.

Or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How it works

All logic lives in `gematria.js`. Each cipher is a small object with a
`value(position)` function mapping a letter's alphabet position (`1–26`) to a
number. Non-letter characters are ignored in totals. See the `CIPHERS` array
to add your own.

## Note

This is built for curiosity and play, not prophecy. All calculation happens
locally in your browser — nothing is sent anywhere.
