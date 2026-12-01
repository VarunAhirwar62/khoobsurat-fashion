// Route aur link checker: src/ ke andar likhe saare internal links ko App.jsx ke routes se milata hai.
// Chalane ke liye: npm run check:links
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(jsx?|mjs)$/.test(name)) files.push(p);
  }
})("src");

const app = readFileSync("src/App.jsx", "utf8");
let adminApp = "";
try { adminApp = readFileSync("src/pages/admin/AdminApp.jsx", "utf8"); } catch { /* AdminApp nahi hai to skip */ }

const routes = new Set(["/"]);
for (const m of app.matchAll(/path="(\/[^"]*)"/g)) routes.add(m[1].replace(/\/\*$/, "") || "/");
for (const m of adminApp.matchAll(/path="([^"*][^"]*)"/g)) routes.add(`/admin/${m[1]}`);

const matchers = [...routes].map((r) => new RegExp(`^${r.replace(/:[^/]+/g, "[^/]+")}/?$`));

const SKIP = /^\/(images|assets|favicon|apple-touch|robots|sitemap|\.netlify)/;
const patterns = [
  /\b(?:to|href)=(?:"(\/[^"]*)"|\{`(\/[^`]*)`\})/g,
  /\bnavigate\(\s*(?:"(\/[^"]*)"|`(\/[^`]*)`)/g,
  /\bpathname:\s*"(\/[^"]*)"/g,
];

const bad = [];
let checked = 0;
for (const file of files) {
  const text = readFileSync(file, "utf8");
  for (const re of patterns) {
    for (const m of text.matchAll(re)) {
      let p = m[1] ?? m[2];
      if (!p || p.startsWith("//") || SKIP.test(p)) continue;
      p = p.replace(/([^/])\$\{[^}]*\}$/, "$1"); // path ke baad ka query string template
      p = p.replace(/\$\{[^}]*\}/g, "x");
      p = p.split(/[?#]/)[0] || "/";
      checked++;
      if (!matchers.some((rx) => rx.test(p))) bad.push(`${file}: ${m[1] ?? m[2]}`);
    }
  }
}

console.log(`Routes found: ${routes.size}. Links checked: ${checked}.`);
if (bad.length) {
  console.log("\nBROKEN (no matching route):");
  bad.forEach((b) => console.log("  - " + b));
  process.exit(1);
}
console.log("No broken internal links found.");