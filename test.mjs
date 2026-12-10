import assert from "node:assert/strict";
import { hexToRgb, rgbToLrv, rgbToLab, ciede2000, matchNearestSwatches } from "./index.mjs";

assert.deepEqual(hexToRgb("#EDEAE0"), [237, 234, 224]);
assert.ok(rgbToLrv(237, 234, 224) > 78 && rgbToLrv(237, 234, 224) < 86);
assert.equal(ciede2000(rgbToLab(200, 195, 185), rgbToLab(200, 195, 185)), 0);
const top = matchNearestSwatches("#D0CAC0", undefined, 1)[0];
assert.equal(top.name, "Agreeable Gray");
console.log("ALL CIELAB / CIEDE2000 / LRV TESTS PASSED:", top);
