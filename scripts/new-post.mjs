import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { slugify } from "./layout.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const postsDir = path.join(root, "content", "posts");

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function parseArgs(argv) {
  const args = argv.slice(2);
  let slug = null;
  let draft = false;
  const titleParts = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--slug" && args[i + 1]) {
      slug = args[++i];
    } else if (a === "--draft") {
      draft = true;
    } else if (!a.startsWith("--")) {
      titleParts.push(a);
    }
  }

  const title = titleParts.join(" ").trim();
  return { title, slug, draft };
}

const { title, slug: slugArg, draft } = parseArgs(process.argv);

if (!title) {
  console.error('Usage: npm run new-post -- "Post title" [--slug custom-slug] [--draft]');
  process.exit(1);
}

const slug = slugArg || slugify(title);
if (!slug) {
  console.error("Could not derive a slug from the title. Use --slug.");
  process.exit(1);
}

const date = todayISO();
const filename = `${date}-${slug}.md`;
const filepath = path.join(postsDir, filename);

fs.mkdirSync(postsDir, { recursive: true });

if (fs.existsSync(filepath)) {
  console.error(`Post already exists: ${filepath}`);
  process.exit(1);
}

const frontmatter = `---
title: "${title.replace(/"/g, '\\"')}"
date: ${date}
description: ""
draft: ${draft}
---

Write here.
`;

fs.writeFileSync(filepath, frontmatter, "utf8");
console.log(`Created ${path.relative(root, filepath)}`);
console.log("Run npm run build to publish HTML.");
