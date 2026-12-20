# berg-site

Personal site served at https://berg.cool via GitHub Pages.

## Authoring

Posts live in `content/posts/` as Markdown with YAML frontmatter. Generated HTML (`index.html`, `blog/`, `projects/`) is committed to the repo — do not edit those by hand; run the build after changing content.

### Post frontmatter

```yaml
---
title: "Post title"
date: 2026-07-28
description: ""   # optional; meta description and SEO
draft: false      # drafts are excluded from the build
---
```

Files must be named `YYYY-MM-DD-slug.md`. The slug in the filename becomes the URL `/blog/slug/` unless you set `slug` in frontmatter.

### Projects

Edit `content/projects.yaml`:

```yaml
- title: Project name
  url: https://example.com
  description: "Optional blurb"
```

## Commands

```bash
npm install
npm run new-post -- "My post title"     # optional: --slug custom --draft
npm run build                           # regenerate HTML
npm run dev                             # preview locally (after build)
```

Publish: commit `content/` and generated HTML, push to `main`.

## Optional CI

You can add a GitHub Actions workflow later that runs `npm run build` and deploys to Pages so only Markdown needs to be committed. The same scripts apply.
