// Builds the game as ONE self-contained MathFishing.html that runs by double-click.
//
// Two things break a normal Vite build when the page is opened straight off disk:
// ES-module scripts are refused by the browser's CORS rules on file://, and the
// assets are looked for as separate files. So this build emits a classic (iife)
// bundle with every imported asset inlined as a data URI, then folds the JS and
// the CSS into the HTML itself.
//
//   npm run build:single
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { build } from 'vite'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(root, 'dist-single')
const target = path.join(root, 'MathFishing.html')

await build({
  root,
  configFile: path.join(root, 'vite.config.js'),
  logLevel: 'warn',
  base: './',
  build: {
    outDir,
    emptyOutDir: true,
    cssCodeSplit: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'app.js',
        assetFileNames: '[name][extname]',
      },
    },
  },
})

let html = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8')

// The Junior platform stylesheet is served from public/, so it is copied rather
// than bundled and has to be pulled in by hand. It references no files of its own.
const publicDir = path.join(root, 'public')
html = html.replace(/<link[^>]*href="\.?\/junior\/([^"]+\.css)"[^>]*>/g, (whole, name) => {
  const file = path.join(publicDir, 'junior', name)
  return fs.existsSync(file) ? `<style>\n${fs.readFileSync(file, 'utf8')}\n</style>` : whole
})

html = html.replace(/<link[^>]*href="\.?\/([^"]+\.css)"[^>]*>/g, (whole, name) => {
  const file = path.join(outDir, name)
  return fs.existsSync(file) ? `<style>\n${fs.readFileSync(file, 'utf8')}\n</style>` : whole
})

// A module script is deferred, a classic one is not, so the bundle has to move
// out of <head> and run once #root exists.
let bundle = ''
html = html.replace(/<script[^>]*src="\.?\/([^"]+\.js)"[^>]*><\/script>/g, (whole, name) => {
  const file = path.join(outDir, name)
  if (!fs.existsSync(file)) return whole
  // "</script" inside the bundle would close the tag early.
  bundle = fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script')
  return ''
})
// Anything still pointing outside the file would be a broken image on file://.
// Checked before the bundle goes in, so minified JS string literals cannot look
// like stray attributes.
const leftovers = [...new Set([...html.matchAll(/(?:src|href)="(?!data:|https?:|#)[^"]*"/g)].map((m) => m[0]))]

// A replacer function, never a replacement string: "$`" inside minified JS would
// otherwise expand into a copy of the whole document.
html = html.replace('</body>', () => `<script>\n${bundle}\n</script>\n</body>`)

fs.writeFileSync(target, html, 'utf8')
// Windows sometimes still holds the freshly written folder; the HTML is already
// safe on disk, so a failed cleanup must not fail the build.
try {
  fs.rmSync(outDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
} catch {
  process.stdout.write(`\n  eslatma: ${path.relative(root, outDir)} o'chmadi, qo'lda o'chirsa bo'ladi\n`)
}

process.stdout.write(
  `\n  ${path.relative(root, target)}  ${(fs.statSync(target).size / 1024 / 1024).toFixed(2)} MB\n` +
  `  tashqi fayl: ${leftovers.length ? leftovers.join(', ') : "yo'q — hammasi ichida"}\n\n`,
)
