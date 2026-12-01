#!/usr/bin/env node
// Lists every text/background colour pair the app uses that falls under
// 4.5:1, in both themes. Run: node scripts/check-contrast.mjs
//
// Pairs are (1) text-* and bg-* on one element, per state (hover:, disabled:)
// and per branch of a ternary, and (2) text on a parent's background, below.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const css = readFileSync(join(root, "app/globals.css"), "utf8");
const block = (selector) => {
  const start = css.indexOf(`${selector} {`);
  const body = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries([...body.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
};
const light = block(":root");
const themes = { light, dark: { ...light, ...block('[data-theme="dark"]') } };

const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

const pairs = new Map();
const add = (text, bg, where) => pairs.set(`${text}|${bg}`, where);

// The static part of each template literal plus one branch at a time.
function* classStrings(src) {
  for (const [, body] of src.matchAll(/`([^`]*)`/g)) {
    const fixed = body.replace(/\$\{[^}]*\}/g, " ");
    yield fixed;
    for (const [, expr] of body.matchAll(/\$\{([^}]*)\}/g))
      for (const [, q] of expr.matchAll(/"([^"\n]*)"/g)) yield `${fixed} ${q}`;
  }
  for (const [, q] of src.replace(/`[^`]*`/g, "").matchAll(/"([^"\n]*)"/g)) yield q;
}

const names = Object.keys(light).join("|");
const find = (s, kind) =>
  [...s.matchAll(new RegExp(`(?<![\\w-])((?:[a-z-]+:)*)${kind}-(${names})(?![\\w/-])`, "g"))].map((m) => ({ state: m[1], token: m[2] }));
const files = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
  });

for (const f of ["app", "components", "lib"].flatMap((d) => files(join(root, d)))) {
  for (const s of classStrings(readFileSync(f, "utf8"))) {
    const t = find(s, "text").filter((x) => !x.state.includes("placeholder"));
    const b = find(s, "bg");
    for (const state of new Set([...t, ...b].map((x) => x.state))) {
      const at = (list) => (list.some((x) => x.state === state) ? list.filter((x) => x.state === state) : list.filter((x) => !x.state));
      for (const x of at(t)) for (const y of at(b)) add(x.token, y.token, f.replace(root, ""));
    }
  }
}

const inherited = {
  paper: ["ink", "muted", "pen", "tick", "red-text"],
  card: ["ink", "muted", "pen", "tick", "red-text"],
  "pen-tint": ["ink", "pen"],
  pen: ["paper"],
  sticky: ["ink", "pen", "muted"],
  "sticky-pink": ["ink", "pen"],
  "sticky-green": ["ink", "pen", "tick", "muted"],
  bench: ["bench-ink", "bench-muted"],
  "bench-panel": ["bench-ink"],
  ...Object.fromEntries(["yellow", "pink", "green", "orange", "sky", "lavender"].map((c) => [`hl-${c}`, ["bench"]])),
};
for (const [bg, texts] of Object.entries(inherited)) for (const t of texts) add(t, bg, "(on a parent)");

let low = 0;
for (const [theme, v] of Object.entries(themes)) {
  const rows = [...pairs].map(([k, where]) => {
    const [t, b] = k.split("|");
    return { t, b, where, r: ratio(v[t], v[b]) };
  });
  const bad = rows.filter((x) => x.r < 4.5).sort((a, b) => a.r - b.r);
  low += bad.length;
  console.log(`${theme}: ${rows.length} pairs, ${bad.length} under 4.5:1, lowest ${Math.min(...rows.map((x) => x.r)).toFixed(2)}:1`);
  for (const x of bad) console.log(`  ${x.r.toFixed(2)}:1  ${x.t} on ${x.b}  ${x.where}`);
}
process.exit(low ? 1 : 0);
