// PostCSS plugin: confines the game's stylesheet to the .mf-app root.
//
// The game ships as one JSX file that the LMS mounts next to its own markup, so
// a stray `button { ... }` or `@keyframes pulse` must never reach the host page.
//   - :root / html / body / #root   -> .mf-app
//   - every other selector          -> ".mf-app <selector>"
//   - @keyframes names              -> prefixed with "mf-" (and their uses)
// Selectors that already start with .mf-app or :where(.mf-app are left alone.

const SCOPE = ".mf-app";
const ROOTS = /^(:root|html|body|#root)(?![\w-])/;

const scopeSelector = (selector) => {
  const sel = selector.trim();
  if (!sel) return sel;
  if (sel.startsWith(SCOPE) || sel.startsWith(":where(.mf-app")) return sel;
  if (ROOTS.test(sel)) return sel.replace(ROOTS, SCOPE);
  return `${SCOPE} ${sel}`;
};

const isKeyframes = (node) => node?.type === "atrule" && /keyframes$/i.test(node.name);

export default function scopeCss() {
  return {
    postcssPlugin: "mf-scope-css",
    Once(root) {
      const renamed = new Map();
      root.walkAtRules(/keyframes$/i, (at) => {
        if (at.params.startsWith("mf-")) return;
        const next = `mf-${at.params}`;
        renamed.set(at.params, next);
        at.params = next;
      });

      root.walkDecls(/^animation(-name)?$/i, (decl) => {
        decl.value = decl.value.replace(/[\w-]+/g, (token) => renamed.get(token) ?? token);
      });

      root.walkRules((rule) => {
        if (isKeyframes(rule.parent)) return;
        rule.selectors = rule.selectors.map(scopeSelector);
      });
    },
  };
}
scopeCss.postcss = true;
