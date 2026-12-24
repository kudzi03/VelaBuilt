# Fonts

Self-hosted, loaded by `next/font/local` in `src/app/layout.tsx`. Licensed
under the SIL Open Font License 1.1 (`OFL-*.txt`, kept alongside as the licence
requires). It declares no Reserved Font Name, so the subset keeps its name.

| File | Source | What was changed |
| --- | --- | --- |
| `archivo-var.woff2` | Archivo (variable, `wght` + `wdth`), Fontsource 5.3.0 latin file | `wght` axis limited to 300–600 and `wdth` to 100–125, the ranges the design uses. Latin subset kept. |

Produced with fontTools (`varLib.instancer.instantiateVariableFont` to limit
the axes, then `subset` with the source file's own latin `unicode-range`),
saved as WOFF2 with Brotli. HarfBuzz default layout features are kept
(kerning, ligatures, contextual alternates).

Archivo sets everything except the large block letters, which are drawn
(`src/blocks/alphabet.ts`). The width axis is used by the restaurant demo.

If the design starts using a weight or width outside these ranges, re-instance
from the source file rather than letting the browser synthesise it.
