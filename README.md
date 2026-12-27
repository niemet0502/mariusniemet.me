# Vincent — personal site

Next.js (App Router) + TypeScript + Tailwind, based on Vercel's Portfolio Starter Kit.

```bash
pnpm install
pnpm dev     # http://localhost:3000 (drafts visible)
pnpm build   # production build (drafts hidden)
```

## Where things live

| What | Where |
| --- | --- |
| Name, company name + URL, email, socials, site URL | `app/config.ts` |
| Intro text | `app/page.tsx` |
| Posts | `content/posts/*.mdx` |
| Post covers | `public/images/posts/` |
| Commonplace passages | `content/commonplace/*.md` |
| Engineering page copy | `content/engineering.ts` |
| Projects list + previews | `content/projects.ts`, images in `public/images/projects/` |
| Music tracks (placeholders) | `content/music.ts`, covers in `public/images/music/` |
| Spotify TODO | `lib/music.ts` |
| Share image design | `lib/og.tsx` |

## Writing a post

### In the studio

Run `pnpm dev` and open <http://localhost:3000/studio> (or click "Edit in studio"
on any post). It edits the same `.mdx` files and saves them as you type.

- `/` opens headings, lists, code blocks, images and links to other posts.
- Paste or drop an image: it's saved to `public/images/posts/<slug>/`.
- `⌘S` saves now, `⌘P` toggles the live preview, `⌘.` toggles focus mode.
- Publish sets `draft: false` and today's date. The post goes live when you
  commit and deploy.

The studio only exists in `pnpm dev`. Production builds return 404 for `/studio`.
Its code lives in `app/studio/` and `lib/studio/`.

### By hand

Create `content/posts/my-post.mdx` (the file name is the URL: `/blog/my-post`):

```mdx
---
title: 'My post'
summary: 'One or two sentences. Used as the description in share previews and RSS.'
publishedAt: '2026-11-01'
image: '/images/posts/my-post.jpg'   # optional, .png or .jpg in /public
tags: [technical]                    # technical and/or personal
draft: false
---

Write here.
```

Set `draft: true` to keep a post out of the home page, RSS, sitemap and the
production build. It stays visible (with a "Draft" tag) in `pnpm dev`.

### Sharing a draft privately

Like Medium's draft links: in the studio, open the post and click **Create share
link** in the sidebar. That adds a random `shareId` to the post's frontmatter;
commit and deploy, and the draft is readable at `/s/<shareId>`.

- Nothing links to it: it's not on the home page, the Writings page, the sitemap
  or RSS, and search engines are told not to index it.
- Anyone with the link can read and forward it. **New link** replaces it,
  **Stop sharing** removes it (both after you deploy).
- Once the post is published, the link forwards to `/blog/<slug>`.
- The repository is public, so the draft and its `shareId` can be read on GitHub.

By hand: add `shareId: '<10 to 32 lowercase letters or digits>'` to the
frontmatter, for example from `openssl rand -hex 8`.

## Commonplace

Passages live in `content/commonplace/*.md`, numbered by filename order.

### In the studio

Run `pnpm dev` and open <http://localhost:3000/studio/commonplace> (or click
**Commonplace** in `/studio`). Add a source and quote, then edit the source,
kind (`read` or `written`), theme, note and featured flag from the sidebar.
Changes save automatically to the `.md` file; `⌘S` / `Ctrl+S` saves now.

Marking one as **featured** sets `featured: true` in its frontmatter.

### By hand

Create the next numbered file, for example `content/commonplace/001-my-passage.md`:

```md
---
kind: read            # read | written
tag: life             # life | work | relationships
source: "Author, Book title"
note: "Optional: why it stayed with me."
featured: false       # true = marked as featured
---
The passage itself. Blank lines become paragraphs.
```

## Environment

Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SITE_URL` to your domain,
locally and in Vercel. Canonical URLs, RSS, the sitemap and share images use it.
