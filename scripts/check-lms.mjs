// Static check of the exported artifact: delivery/MathFishing.jsx.
//   npm run check:lms
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { parseAst } from "rolldown/parseAst";
import postcss from "postcss";

const file = new URL("../delivery/MathFishing.jsx", import.meta.url);
const source = await readFile(file, "utf8");
const ast = parseAst(source);

const imports = ast.body.filter((node) => node.type === "ImportDeclaration");
assert(imports.length > 0, "Host React import is required");
assert(imports.every((node) => node.source.value === "react"), "Only React may remain external");
for (const [token, why] of [
  ["import(", "no dynamic imports or chunks"],
  ["import.meta", "no build-time module metadata"],
  ["process.env", "no Node environment dependency"],
  ["localStorage", "no storage (sandboxed iframe)"],
  ["sessionStorage", "no storage (sandboxed iframe)"],
  ["fetch(", "no network requests"],
  ["XMLHttpRequest", "no network requests"],
  ["eval(", "no eval (CSP)"],
  ["new Function(", "no eval (CSP)"],
]) assert(!source.includes(token), `Forbidden token ${JSON.stringify(token)}: ${why}`);

const exported = ast.body.flatMap((node) => node.type === "ExportNamedDeclaration"
  ? node.specifiers.map((s) => s.exported.name) : []);
assert(exported.includes("default"), "Default React component must be exported");
assert(exported.includes("mathFishingManifest"), "Runtime manifest must be exported");

// The embedded stylesheet must be fully scoped to .mf-app.
const marker = "var mathfishing_default = ";
const cssStart = source.indexOf(marker);
assert(cssStart > -1, "Embedded stylesheet not found");
const literal = source.slice(cssStart + marker.length, source.indexOf(";\n", cssStart));
const css = JSON.parse(literal);
const unscoped = [];
const keyframes = [];
const sheet = postcss.parse(css);
sheet.walkRules((rule) => {
  if (rule.parent?.type === "atrule" && /keyframes$/i.test(rule.parent.name)) return;
  for (const selector of rule.selectors) {
    if (!/^(\.mf-app|:where\(\.mf-app)/.test(selector.trim())) unscoped.push(selector);
  }
});
sheet.walkAtRules(/keyframes$/i, (at) => keyframes.push(at.params));
assert.deepEqual(unscoped, [], `Unscoped CSS selectors would leak into the host: ${unscoped.slice(0, 5)}`);
assert(keyframes.length > 0 && keyframes.every((name) => name.startsWith("mf-")), "All @keyframes must be mf- prefixed");

for (const token of ["math-fishing", "AquariumSimulation", "createQuestionQueue", "Baliq ovini boshlash", "data:image/png;base64"]) {
  assert(source.includes(token), `Missing embedded game content: ${token}`);
}
// The interface is Uzbek only. The curriculum table keeps its Russian topic
// titles (lesson-plan source data) but nothing renders them, so it is skipped.
const curriculum = source.indexOf("var CURRICULUM = ");
const curriculumEnd = source.indexOf("\n};", curriculum);
assert(curriculum > -1 && curriculumEnd > curriculum, "Curriculum block not found; update the check");
const body = (source.slice(0, curriculum) + source.slice(curriculumEnd)).replace(/\/\*[\s\S]*?\*\//g, "");
assert(!/[А-Яа-яЁё]{3,}/.test(body), "Cyrillic text left in the interface");

console.log(JSON.stringify({
  file: "delivery/MathFishing.jsx",
  bytes: Buffer.byteLength(source),
  sha256: createHash("sha256").update(source).digest("hex"),
  externalImports: imports.map((node) => node.source.value),
  exports: exported,
  cssRules: "all scoped to .mf-app",
  keyframes: keyframes.length,
}, null, 2));
