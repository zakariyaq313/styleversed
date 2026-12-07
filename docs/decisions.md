# Decision log (append-only)

Format: date · decision · why. Newest at the bottom. Update CLAUDE.md whenever a decision changes it.

---

**2026-12-03 · Scope: Western menswear, solid colours.**
Keeps v1 shippable in 3 weeks. Patterns, womenswear, one-piece and non-Western wear are later; the data model (`SlotDef.covers`, `SurfaceSpec.pattern`, `catalog`) keeps them additive.

**2026-12-04 · Guided Mode uses researched conventions, not colour-wheel harmonies.**
Menswear sources agree that value contrast and chroma restraint matter more than hue relationships. Rules live in `docs/styling-rules.md`, each labelled consensus, one school or product heuristic.

**2026-12-04 · JS computes every colour token; CSS relative colour syntax is an enhancement only.**
Relative colour syntax was Baseline "newly available" (Sept 2024) but not yet "widely available" at decision time. The contrast guarantees need exact maths in JS anyway.

**2026-12-07 · No garment artwork in v1; outfits render as a CSS colour-block figure.**
Garment visuals were explored in depth, and all three routes stalled the project before any app code existed:
- **SVG technical flats:** no free set is redistributable in a public repo; hand-drawn-in-code flats reached product-catalogue quality but looked illustrated rather than real.
- **Procedural 3D (three.js):** a full OCBD reached a credible product render (~263k triangles, 118 draw calls, ~0.2 s build), but folds were hand-placed, and contrast guarantees and file size got harder.
- **Photo recolouring:** recolouring a light garment photo in linear light (`target × Y/Y_median`) looked real and matched swatches within ΔEok < 0.001. It is the preferred future approach, but it needs a photo shoot.

A flat swatch is also the most honest colour display. `OutfitView` isolates rendering, so visuals become a later single-component upgrade (CLAUDE.md §13, stretch 1).

**2026-12-07 · Photo upload and eyedropper moved to stretch.**
HEIC decoding, white-balance handling and an accessible magnifier would cost 4–6 sessions that v1 needs for the core.

**2026-12-07 · The app is named StyleVersed.**
Final name, chosen by the owner. It replaces the working name "Outfit Colour Studio" and the earlier candidate list.

**2026-12-07 · UI is design-first: the owner designs in Claude Design, the agent implements.**
No layout, component, token, typography or styling work starts without an approved design. Fonts, `tokens.css` and the visual system were moved out of session 1 for this reason. Logic, data, tests and infrastructure go ahead without a design.

**2026-12-07 · Deploy to GitHub Pages; the owner writes the commits.**
One platform for code, CI and hosting, with no extra account. The app keeps its state in query params, so Pages' lack of SPA rewrites doesn't matter. Vite `base` is `/styleversed/`.

**2026-12-07 · Toolchain: Node 26.14 LTS, pnpm 12, TypeScript 6.0, ESLint 10.**
typescript-eslint 8.74 supports TypeScript only up to 6.0, so TypeScript 7 waits. ESLint 9 is end-of-life. jsx-a11y 6.10.2 still declares ESLint ≤ 9 but was checked to report correctly on ESLint 10, so its peer range is allowed in `pnpm-workspace.yaml`.
