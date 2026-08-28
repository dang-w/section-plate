# Changelog

## 0.2.0

Removed the doctrinal variant. Section Plate now ships two variants instead of three.

- **Removed** Section Plate Light (doctrinal) and Section Plate Keyed.
- **Added** Section Plate Light — the former Keyed variant's token treatment,
  renamed. Functions/constants/numbers take slate, classes/types/interfaces take
  verdigris, on top of the three accents and four ink weights.
- **Added** the same keyed treatment to Section Plate Dark, using the dark ground's
  own slate/verdigris pair (the dark ANSI blue and cyan) — the light pair fails
  contrast on a dark ground (2.93:1 and 3.02:1), so it could not be reused as-is.
- **Changed** `entity.name.function` is no longer bold in either variant: both now
  carry a hue for functions, so the bold was redundant decoration. Bold remains on
  `markup.bold` and Markdown headings, which is the markup's own meaning rather than
  a syntax role.
- This was a judgement call from using the doctrinal variant for real work, not a
  finding from any automated check — it passed every contrast and shape test the
  shipped variants pass. With types and plain variables identical in colour and
  weight, ordinary code took more reading than it should. See the design spec §2 for
  the full account.

## 0.1.0

Initial release.

- Section Plate Light — doctrinal: three accents over four ink weights.
- Section Plate Keyed — adds slate and verdigris for functions and types.
- Section Plate Dark — the plate under a dark lamp.
- All 16 ANSI terminal colours defined per variant.
- Semantic highlighting enabled.
