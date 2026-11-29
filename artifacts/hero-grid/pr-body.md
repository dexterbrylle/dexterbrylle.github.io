## Summary

The home hero's static dots become a quiet illustration of routing around failure. Includes latest main through `63c0fb0`; the merge and refreshed browser checks pass locally.

```text
CSS dots → idle canvas → packets → failed node → grid detour → recovery blink
reduced motion / no JavaScript → static CSS dots
```

Home-only TypeScript reads the theme tokens, feathers marks around measured text bounds, caps rendering at 30fps and DPR 2, pauses offscreen/hidden, and cleans up on Astro swaps and page lifecycle changes. The minified home module is 4.0 KiB, with no dependencies. DESIGN.md documents the hero grid and reduced-motion fallback.

## Evidence

Before and after at 1440×1000, light:

<img src="https://raw.githubusercontent.com/dexterbrylle/dexterbrylle.github.io/feat/hero-routing-grid/artifacts/hero-grid/before-1440-light.png" width="720" alt="Before: static home hero dots in light theme">
<img src="https://raw.githubusercontent.com/dexterbrylle/dexterbrylle.github.io/feat/hero-routing-grid/artifacts/hero-grid/after-1440-light.png" width="720" alt="After: ink packets on the same home hero grid in light theme">

Before and after at 375×812, dark:

<img src="https://raw.githubusercontent.com/dexterbrylle/dexterbrylle.github.io/feat/hero-routing-grid/artifacts/hero-grid/before-375-dark.png" width="300" alt="Before: static mobile hero in dark theme">
<img src="https://raw.githubusercontent.com/dexterbrylle/dexterbrylle.github.io/feat/hero-routing-grid/artifacts/hero-grid/after-375-dark.png" width="300" alt="After: mobile packets in dark theme">

[Five-second failure / reroute / recovery recording](https://github.com/dexterbrylle/dexterbrylle.github.io/blob/feat/hero-routing-grid/artifacts/hero-grid/routing-around-failure.mp4) · [all four before/after combinations](https://github.com/dexterbrylle/dexterbrylle.github.io/tree/feat/hero-routing-grid/artifacts/hero-grid)

Verified in real Chrome at 1440×1000 and 375×812, both themes and DPR 2:

- CSS and canvas dot centers match in pixel comparisons. Packet positions use the same 16px center-top grid.
- Traced packets detour beside a failed node and never enter it. Recovery follows after 3–4 seconds, with one yellow mark at a time.
- Headline and kicker remain legible. CLS is 0. No console errors.
- Reduced-motion load and live changes retain the static CSS grid. Footer theme switching refreshes canvas colors.
- No offscreen animation draws. The browser report records page task time during 1.5-second offscreen samples.
- Away/back navigation and repeated Astro lifecycle events leave one canvas and one animation loop.

Commands passed using Node 24.13.0 and preview at `http://127.0.0.1:4321`:

```sh
MERMAID_BROWSER_CHANNEL=chrome npm run build
VERIFY_URL=http://127.0.0.1:4321 MERMAID_BROWSER_CHANNEL=chrome VERIFY_OUTPUT=/Volumes/Codex/Projects/dexterbrylle.com/artifacts/hero-grid/reading node scripts/verify-reading.mjs
VERIFY_URL=http://127.0.0.1:4321 MERMAID_BROWSER_CHANNEL=chrome node scripts/verify-seo.mjs
VERIFY_URL=http://127.0.0.1:4321 MERMAID_BROWSER_CHANNEL=chrome node scripts/verify-hero-grid.mjs
```

[Browser report](https://github.com/dexterbrylle/dexterbrylle.github.io/blob/feat/hero-routing-grid/artifacts/hero-grid/report.json) · [Grid alignment report](https://github.com/dexterbrylle/dexterbrylle.github.io/blob/feat/hero-routing-grid/artifacts/hero-grid/grid-alignment.json)

## Merge Danger

**Door:** two-way. Reverting restores the static CSS grid.

**Blast Radius:** home. The animation imports only on the home page and does not alter the nav marker, content, or reading routes.
