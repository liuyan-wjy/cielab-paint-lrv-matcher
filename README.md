# CIELAB Paint & LRV Matcher (`cielab-paint-lrv-matcher`)

Zero-dependency JavaScript/ESM implementation of **sRGB → XYZ (D65) → CIELAB**, **CIEDE2000 (`ΔE00`) perceptual color distance**, and **CIE Y Light Reflectance Value (LRV)** for matching architectural wall photos and hex swatches against popular paint decks.

> Live browser tools built on this color-science approach:
> - **[Paint Color Matcher (Sherwin-Williams, Benjamin Moore, Behr + 5-Color Saved Palette)](https://airoomvisualizer.com/paint-color-matcher)**
> - **[AI Room Visualizer — Instant Wall Recoloring & 2K AI Renders](https://airoomvisualizer.com/)**
> - **[House Color Visualizer](https://airoomvisualizer.com/house-color-visualizer)**
> - **[Exterior Paint Visualizer](https://airoomvisualizer.com/exterior-paint-visualizer)**
> - **[Bathroom Tile Simulator](https://airoomvisualizer.com/bathroom-tile-simulator)**

## Interactive Demo (GitHub Pages)
Open the live browser calculator at: https://liuyan-wjy.github.io/cielab-paint-lrv-matcher/

## Why CIEDE2000 Instead of Euclidean RGB?
Euclidean distance in sRGB treats warm off-whites, cool greiges, and muted sages unequally relative to human vision. Converting linear sRGB to CIELAB (D65 illuminant) and scoring with CIEDE2000 (`ΔE00`) preserves undertone accuracy across daylight shifts.

## Quick Usage
```js
import { rgbToLrv, hexToRgb, matchNearestSwatches } from "./index.mjs";

const [r, g, b] = hexToRgb("#D0CAC0");
console.log("LRV:", rgbToLrv(r, g, b));
console.log("Closest swatches:", matchNearestSwatches("#D0CAC0"));
```

## Run Tests
```bash
node test.mjs
```

## License
MIT
