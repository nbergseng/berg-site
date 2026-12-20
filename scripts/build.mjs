import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { marked } from "marked";
import { page, formatDate, SITE_TITLE } from "./layout.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const postsDir = path.join(root, "content", "posts");
const projectsPath = path.join(root, "content", "projects.yaml");

const POST_FILENAME = /^(\d{4}-\d{2}-\d{2})-(.+)\.md$/;

function normalizeDate(value, fallback) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (value != null) {
    const s = String(value).slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  }
  return fallback;
}

function loadPosts() {
  if (!fs.existsSync(postsDir)) return [];

  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".md"));
  const posts = [];

  for (const file of files) {
    const match = file.match(POST_FILENAME);
    if (!match) {
      console.warn(`Skipping ${file}: expected YYYY-MM-DD-slug.md`);
      continue;
    }
    const raw = fs.readFileSync(path.join(postsDir, file), "utf8");
    const { data, content } = matter(raw);
    if (data.draft === true) continue;

    const slugFromFile = match[2];
    const date = normalizeDate(data.date, match[1]);
    const title = data.title || slugFromFile;
    const slug = data.slug || slugFromFile;

    posts.push({
      file,
      slug,
      title,
      date,
      description: data.description || "",
      html: marked.parse(content),
    });
  }

  posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return posts;
}

function parseProjectsYaml(text) {
  const projects = [];
  let current = null;

  for (const line of text.split("\n")) {
    const item = line.match(/^\s*-\s*title:\s*(.+)$/);
    if (item) {
      if (current) projects.push(current);
      current = { title: unquote(item[1].trim()), url: "", description: "" };
      continue;
    }
    if (!current) continue;
    const url = line.match(/^\s+url:\s*(.+)$/);
    if (url) {
      current.url = unquote(url[1].trim());
      continue;
    }
    const desc = line.match(/^\s+description:\s*(.*)$/);
    if (desc) {
      current.description = unquote(desc[1].trim());
    }
  }
  if (current) projects.push(current);
  return projects;
}

function unquote(s) {
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

function loadProjects() {
  if (!fs.existsSync(projectsPath)) return [];
  const text = fs.readFileSync(projectsPath, "utf8");
  return parseProjectsYaml(text);
}

function writeFile(relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

function postListHtml(posts, limit = null) {
  const list = limit != null ? posts.slice(0, limit) : posts;
  if (list.length === 0) {
    return "<p class=\"muted\">No posts yet.</p>";
  }
  const items = list
    .map(
      (p) =>
        `      <li><a href="/blog/${encodeURIComponent(p.slug)}/">${escapeHtml(p.title)}</a> <time datetime="${p.date}">${formatDate(p.date)}</time></li>`
    )
    .join("\n");
  return `<ul class="post-list">\n${items}\n    </ul>`;
}

function projectsListHtml(projects) {
  if (projects.length === 0) {
    return "<p class=\"muted\">No projects listed.</p>";
  }
  const items = projects
    .map((p) => {
      const desc = p.description
        ? `<p class="project-desc">${escapeHtml(p.description)}</p>`
        : "";
      return `      <li><a href="${escapeAttr(p.url)}">${escapeHtml(p.title)}</a>${desc}</li>`;
    })
    .join("\n");
  return `<ul class="project-list">\n${items}\n    </ul>`;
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

const posts = loadPosts();
const projects = loadProjects();

// Home
const recent = postListHtml(posts, 5);
const homeBody = `    <div class="hero">
      <h1 class="site-title">${SITE_TITLE}</h1>
      <p class="tagline">Personal site</p>
    </div>
    <section class="home-section">
      <h2>Recent posts</h2>
${recent}
      <p><a href="/blog/">All posts</a></p>
    </section>
    <section class="home-section">
      <h2>Projects</h2>
${projectsListHtml(projects)}
      <p><a href="/projects/">All projects</a></p>
    </section>`;

writeFile(
  "index.html",
  page({
    title: SITE_TITLE,
    cssHref: "styles.css",
    body: homeBody,
    centered: true,
  })
);

// Blog index
const blogBody = `    <h1>Blog</h1>
${postListHtml(posts)}`;

writeFile(
  "blog/index.html",
  page({
    title: "Blog",
    cssHref: "../styles.css",
    body: blogBody,
  })
);

// Post pages
const blogDir = path.join(root, "blog");
if (fs.existsSync(blogDir)) {
  for (const entry of fs.readdirSync(blogDir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      const indexPath = path.join(blogDir, entry.name, "index.html");
      if (fs.existsSync(indexPath)) {
        fs.rmSync(path.join(blogDir, entry.name), { recursive: true, force: true });
      }
    }
  }
}

for (const p of posts) {
  const article = `    <article class="prose">
      <header class="post-header">
        <h1>${escapeHtml(p.title)}</h1>
        <p class="post-meta"><time datetime="${p.date}">${formatDate(p.date)}</time></p>
      </header>
      ${p.html}
    </article>`;

  writeFile(
    `blog/${p.slug}/index.html`,
    page({
      title: p.title,
      description: p.description,
      cssHref: "../../styles.css",
      body: article,
    })
  );
}

// Projects index
const projectsBody = `    <h1>Projects</h1>
${projectsListHtml(projects)}`;

writeFile(
  "projects/index.html",
  page({
    title: "Projects",
    cssHref: "../styles.css",
    body: projectsBody,
  })
);

console.log(`Built ${posts.length} post(s), ${projects.length} project(s).`);
