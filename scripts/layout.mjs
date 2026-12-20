const SITE_TITLE = "berg.cool";

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * @param {object} opts
 * @param {string} opts.title - Page <title> and optional h1 context
 * @param {string} [opts.description]
 * @param {string} opts.cssHref - Relative path to styles.css
 * @param {string} opts.body - Main HTML content inside <main>
 * @param {boolean} [opts.centered] - Center main content (home hero)
 */
export function page({ title, description = "", cssHref, body, centered = false }) {
  const fullTitle = title === SITE_TITLE ? SITE_TITLE : `${title} · ${SITE_TITLE}`;
  const metaDesc = description
    ? `  <meta name="description" content="${escapeAttr(description)}" />\n`
    : "";

  const mainClass = centered ? "main-centered" : "main-column";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(fullTitle)}</title>
${metaDesc}  <link rel="stylesheet" href="${escapeAttr(cssHref)}" />
</head>
<body>
  <header class="site-header">
    <nav class="site-nav" aria-label="Primary">
      <a href="/">Home</a>
      <a href="/blog/">Blog</a>
      <a href="/projects/">Projects</a>
    </nav>
  </header>
  <main class="${mainClass}">
${body}
  </main>
  <footer class="site-footer">
    <p><a href="https://berg.cool">berg.cool</a></p>
  </footer>
</body>
</html>
`;
}

export function navPathsFromDepth(depth) {
  if (depth === 0) return { css: "styles.css", home: "index.html" };
  const up = "../".repeat(depth);
  return { css: `${up}styles.css`, home: `${up}index.html` };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(s) {
  return escapeHtml(s);
}

export { SITE_TITLE };
