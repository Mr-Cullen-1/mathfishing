// Local LMS sandbox for QA: compiles delivery/MathFishing.jsx into a runner the
// way the LMS build worker would, and serves it in an iframe with the strict
// sandbox and CSP from LMS-INTEGRATION.md. Nothing here ships to the LMS.
//
//   node scripts/serve-lms-preview.mjs   ->  http://127.0.0.1:4175
import { createServer } from "node:http";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "vite";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = new URL("../.tools/lms-preview/", import.meta.url);
await mkdir(new URL("game/", out), { recursive: true });
await build({
  root, configFile: false, logLevel: "warn",
  oxc: { jsx: { runtime: "classic" } },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  build: {
    outDir: fileURLToPath(new URL("game/", out)), emptyOutDir: false,
    minify: true, sourcemap: false,
    lib: { entry: "tests/lms/runtime.jsx", name: "LmsRuntime", formats: ["iife"], fileName: () => "runner.js" },
    rolldownOptions: { output: { codeSplitting: false } },
  },
});

const gameHtml = `<!doctype html><html lang="uz"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>html,body,#root{margin:0;height:100%}</style>
<title>Isolated JSX runtime</title></head><body><div id="root"></div><script src="runner.js"></script></body></html>`;

const parentHtml = `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>html,body{margin:0;height:100%;overflow:hidden}body{display:grid;grid-template-rows:36px minmax(0,1fr)}header{font:14px system-ui;padding:8px;background:#0b5d7a;color:white}iframe{border:0;width:100%;height:100%;display:block;min-height:0}</style>
</head><body><header>Local LMS sandbox — QA only</header><iframe title="Math Fishing" sandbox="allow-scripts" allow="autoplay; fullscreen" referrerpolicy="no-referrer" src="/game/"></iframe>
<script>
window.__lmsMessages = [];
const frame = document.querySelector('iframe');
frame.addEventListener('load', () => {
  const channelId = crypto.randomUUID();
  const channel = new MessageChannel();
  channel.port1.onmessage = ({ data }) => {
    if (data?.protocol !== 'lms-game/v1') return;
    window.__lmsMessages.push(data);
  };
  frame.contentWindow.postMessage({ protocol: 'lms-game/v1', type: 'init', channelId }, '*', [channel.port2]);
});
</script></body></html>`;

const CSP = "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'";
const pages = new Map([
  ["/", ["text/html; charset=utf-8", parentHtml]],
  ["/game/", ["text/html; charset=utf-8", gameHtml]],
]);

createServer(async (req, res) => {
  const path = new URL(req.url, "http://127.0.0.1").pathname;
  const headers = { "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store" };
  if (path.startsWith("/game/")) headers["Content-Security-Policy"] = CSP;
  if (path === "/game/runner.js") {
    res.writeHead(200, { ...headers, "Content-Type": "text/javascript; charset=utf-8" });
    res.end(await readFile(new URL("game/runner.js", out)));
    return;
  }
  const page = pages.get(path);
  if (!page) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { ...headers, "Content-Type": page[0] });
  res.end(page[1]);
}).listen(4175, "127.0.0.1", () => console.log("LMS sandbox preview: http://127.0.0.1:4175"));
