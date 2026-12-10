# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Node 26 (current LTS) is required (`.nvmrc`, `engines` in `package.json`).
Astro will not run on older majors. Node is managed by mise, which already puts
Node 26 on the PATH in every shell — run npm directly, with no version-manager
prefix (there is no nvm on this machine):

```bash
npm run dev      # dev server on http://localhost:4321
npm run build    # static build into dist/
npm run preview  # serve the production build
npm test         # build, then run the Vitest suite against dist/
npm run test:dist  # rerun the tests on the existing dist/ without rebuilding
npm run lint       # ESLint over .astro/.ts/.js (lint:fix to autofix)
npm run format     # Prettier, in place (format:check only reports)
```

If a build fails with a syntax or engine error, check `node --version`; only if
it is below 26, prefix the command with `eval "$(mise env -s bash)" &&`.

Linting is ESLint (flat config in `eslint.config.js`: `typescript-eslint`
strict + stylistic and `eslint-plugin-astro`). Formatting is Prettier
(`.prettierrc.json`, with `prettier-plugin-astro` and
`prettier-plugin-tailwindcss`, which sorts class lists using the theme in
`src/styles/global.css`); `eslint-config-prettier` keeps ESLint out of layout.
A husky pre-commit hook (`.husky/pre-commit`, installed by `npm install` via
the `prepare` script) runs lint-staged: `eslint --fix` and `prettier --write`
on staged files only (config in `package.json`), and blocks the commit on
unfixable lint errors.
`eslint-plugin-jsx-a11y` is left out because it does not support ESLint 10 yet.
Verification is `npm run lint`, `npm run format:check` and `npm test`: `astro build`
type-checks `.astro` files and validates every content-collection entry against
its Zod schema, then Vitest (`tests/*.test.ts`) parses the built HTML in `dist/`
and checks titles, descriptions, canonicals/`og:url` (absolute, trailing slash),
`og:image`, JSON-LD (`@id` references, FAQPage matching the visible FAQ),
internal links/assets/`#fragment` targets, that WhatsApp/Instagram links come
from `src/consts.ts`, and that drafts are not built. Tests discover pages from
`dist/`, so a new page is covered automatically. CI (`deploy.yml`) runs
`npm run lint`, `npm run format:check` and `npm test` in a `test` job that the deploy depends on.

## Architecture

Astro 7 in `output: 'static'` mode + Tailwind CSS 4 (via the `@tailwindcss/vite`
plugin in `astro.config.mjs`; there is no `tailwind.config.*` file). No
client-side framework and no JS islands — everything ships as static HTML.
Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with
`withastro/action` and publishes `dist/` to GitHub Pages. The custom domain
comes from `public/CNAME`.

All user-facing copy is **Brazilian Portuguese** (`lang="pt-BR"`); code, file
names, and comments are English.

### The landing page is the site

`src/pages/index.astro` (~600 lines) is a single-file marketing page: hero,
credentials, Sobre, Demandas, Como funciona, Abordagem, Avaliações, Blog, FAQ,
Contato. Section content lives in typed arrays in the frontmatter
(`credentials`, `demands`, `steps`, `pillars`, `faqs`) — edit those arrays
rather than the markup when changing copy. The `faqs` array also feeds the
`FAQPage` JSON-LD in the same file, so it stays in sync automatically.

Sections are addressed by `id` (`#sobre`, `#demandas`, `#como-funciona`,
`#faq`, …) and the nav/footer link to `/#<id>`, which resolves from any route.
Adding or renaming a section id means updating the `nav`/`footerNav` arrays in
`BaseLayout.astro`.

Repeated utility-class strings inside `index.astro` are hoisted into local
consts (`eyebrow`, `sectionTitle`); reuse them for new sections.

### Layouts and shared chrome

- `src/layouts/BaseLayout.astro` — the only HTML shell: head/SEO/canonical/OG,
  JSON-LD injection via the `schema` prop, header, footer. `wide` renders a
  full-bleed `<main>` for the landing page; the default wraps content in a
  centred `max-w-3xl` column (used by blog posts).
- `src/layouts/BlogPost.astro` — wraps `BaseLayout` for individual posts.

### Standalone pages

Root-level pages are plain `.astro` files in `src/pages/` (`sobre.astro`,
`tela-seguro-petrobras.astro`), each built on `BaseLayout` with its copy in
typed arrays in the frontmatter, like the landing page. There is no Markdown
collection for them.

### Blog content collection

`src/content.config.ts` defines a single `blog` collection (Content Layer API,
`glob()` loader; entries are addressed by `entry.id` and rendered with
`render(entry)`). Posts are rendered by `src/pages/blog/[slug].astro` and
listed at `/blog`; `draft: true` entries are filtered out in
`getStaticPaths`/`getCollection`.

**Slugs are decoupled from filenames**: Markdown filenames are English, and the
public URL comes from an optional `slug` frontmatter field, which the `glob()`
loader uses as the entry `id`. It is deliberately _not_ declared in the Zod
schema.

### Blog is built but not linked

`/blog/` and the post pages are only built when at least one post has
`draft: false` (hence the `[...index].astro` rest route); today every post is a
draft. The blog is also hidden from the site: the nav
and footer entries in `BaseLayout.astro` are commented out, and the homepage
blog section is gated behind `posts.length > 10` in `index.astro`. Re-enabling
means touching all three places.

## Conventions

- **Never hardcode hex colors.** The full brand palette lives in the
  `@theme` block (`--color-brand-*`) in `src/styles/global.css` and is the single
  source of truth (`text-brand-dark`, `bg-brand-accent`, `bg-brand-card-peach`, …),
  including `on-dark-*` tints for the dark sections.
- Contact details (WhatsApp number and prefilled message, Instagram, CRP,
  Google reviews link, `SITE_URL`) live in `src/consts.ts` — import from there,
  never inline. All WhatsApp CTAs go through `components/WhatsAppButton.astro`.
- Markdown bodies are styled by the `prose-custom` custom utility (`@utility`) in
  `src/styles/global.css`, not by a typography plugin.
- Images in `src/assets/` are rendered with Astro's `<Image>` (optimized to
  webp); `public/` is for pass-through assets only (favicons, CNAME).
- Custom Tailwind theme tokens worth knowing: the `nav:` breakpoint (900px) for the
  nav collapse, `max-w-content` (1280px) for the landing column, the
  `hero`/`cta-title` fluid font sizes, and `bg-photo-placeholder` for
  pending-photo slots.
- Commit messages are short imperative sentences ("Load the hero portrait
  eagerly").
