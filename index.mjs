/**
 * Zero-dependency sRGB -> XYZ(D65) -> CIELAB + CIEDE2000 + LRV paint matching utilities.
 * Companion open-source reference for https://airoomvisualizer.com/paint-color-matcher
 */

export function hexToRgb(hex) {
  const clean = String(hex).trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error(`Invalid hex color: ${hex}`);
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function srgbToLinear(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Light Reflectance Value (0-100) per CIE Y luminance */
export function rgbToLrv(r, g, b) {
  const Y = 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
  return Math.round(Y * 1000) / 10;
}

export function rgbToLab(r, g, b) {
  const rl = srgbToLinear(r), gl = srgbToLinear(g), bl = srgbToLinear(b);
  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750) / 1.00000;
  const z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** Perceptual CIEDE2000 Delta-E distance */
export function ciede2000(lab1, lab2) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const C1 = Math.hypot(lab1.a, lab1.b);
  const C2 = Math.hypot(lab2.a, lab2.b);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + Math.pow(25, 7))));
  const a1p = (1 + G) * lab1.a;
  const a2p = (1 + G) * lab2.a;
  const C1p = Math.hypot(a1p, lab1.b);
  const C2p = Math.hypot(a2p, lab2.b);
  const h1p = (Math.atan2(lab1.b, a1p) * deg + 360) % 360;
  const h2p = (Math.atan2(lab2.b, a2p) * deg + 360) % 360;
  const dLp = lab2.L - lab1.L;
  const dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p !== 0) {
    if (Math.abs(h2p - h1p) <= 180) dhp = h2p - h1p;
    else if (h2p - h1p > 180) dhp = h2p - h1p - 360;
    else dhp = h2p - h1p + 360;
  }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const LpBar = (lab1.L + lab2.L) / 2;
  const CpBar = (C1p + C2p) / 2;
  let hpBar = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hpBar = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hpBar = (h1p + h2p + 360) / 2;
    else hpBar = (h1p + h2p - 360) / 2;
  }
  const T = 1 - 0.17 * Math.cos((hpBar - 30) * rad) + 0.24 * Math.cos((2 * hpBar) * rad) + 0.32 * Math.cos((3 * hpBar + 6) * rad) - 0.20 * Math.cos((4 * hpBar - 63) * rad);
  const dTheta = 30 * Math.exp(-Math.pow((hpBar - 275) / 25, 2));
  const CpBar7 = Math.pow(CpBar, 7);
  const Rc = 2 * Math.sqrt(CpBar7 / (CpBar7 + Math.pow(25, 7)));
  const Sl = 1 + (0.015 * Math.pow(LpBar - 50, 2)) / Math.sqrt(20 + Math.pow(LpBar - 50, 2));
  const Sc = 1 + 0.045 * CpBar;
  const Sh = 1 + 0.015 * CpBar * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt(
    Math.pow(dLp / Sl, 2) +
    Math.pow(dCp / Sc, 2) +
    Math.pow(dHp / Sh, 2) +
    Rt * (dCp / Sc) * (dHp / Sh)
  );
}

export const SAMPLE_ARCHITECTURAL_SWATCHES = [
  { brand: "Sherwin-Williams", code: "SW 7008", name: "Alabaster", hex: "#EDEAE0", lrv: 82 },
  { brand: "Sherwin-Williams", code: "SW 7029", name: "Agreeable Gray", hex: "#D1CBC1", lrv: 60 },
  { brand: "Sherwin-Williams", code: "SW 6204", name: "Sea Salt", hex: "#CDD2CA", lrv: 63 },
  { brand: "Sherwin-Williams", code: "SW 6244", name: "Naval", hex: "#2F3D4C", lrv: 4 },
  { brand: "Benjamin Moore", code: "OC-17", name: "White Dove", hex: "#F0EFE9", lrv: 83 },
  { brand: "Benjamin Moore", code: "HC-172", name: "Revere Pewter", hex: "#CBC6B8", lrv: 55 },
  { brand: "Benjamin Moore", code: "HC-154", name: "Hale Navy", hex: "#434C56", lrv: 8 },
  { brand: "Behr", code: "N520-2", name: "Swiss Coffee", hex: "#EFECE2", lrv: 84 },
  { brand: "Behr", code: "PPU18-06", name: "Blank Canvas", hex: "#EFECE3", lrv: 84 },
  { brand: "Behr", code: "S410-4", name: "Back to Nature", hex: "#9E9E84", lrv: 34 },
];

export function matchNearestSwatches(hex, swatches = SAMPLE_ARCHITECTURAL_SWATCHES, limit = 3) {
  const [r, g, b] = hexToRgb(hex);
  const lab = rgbToLab(r, g, b);
  return swatches
    .map((s) => {
      const [sr, sg, sb] = hexToRgb(s.hex);
      const deltaE = Math.round(ciede2000(lab, rgbToLab(sr, sg, sb)) * 100) / 100;
      return { ...s, deltaE };
    })
    .sort((a, b) => a.deltaE - b.deltaE)
    .slice(0, limit);
}
