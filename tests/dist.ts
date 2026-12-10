/**
 * Helpers for tests that inspect the static build in dist/. Run `npm test`
 * (which builds first) rather than `vitest` alone, or the output may be stale.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse, type HTMLElement } from "node-html-parser";

export const DIST = join(import.meta.dirname, "..", "dist");

if (!existsSync(DIST)) {
  throw new Error(
    "dist/ not found: run `npm test`, which builds the site first.",
  );
}

export interface Page {
  /** Public URL path, e.g. "/" or "/sobre/". */
  path: string;
  file: string;
  doc: HTMLElement;
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory())
      return entry.name === "_astro" ? [] : htmlFiles(full);
    return entry.name.endsWith(".html") ? [full] : [];
  });
}

export const pages: Page[] = htmlFiles(DIST).map((file) => {
  const rel = relative(DIST, file).split(sep).join("/");
  const path = "/" + rel.replace(/(^|\/)index\.html$/, "$1");
  return { path, file, doc: parse(readFileSync(file, "utf8")) };
});

export const pageByPath = (path: string) => pages.find((p) => p.path === path);

/** Whether a root-relative URL path is served by a file in dist/. */
export function existsInDist(urlPath: string): boolean {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  const target = join(DIST, clean);
  return clean.endsWith("/")
    ? existsSync(join(target, "index.html"))
    : existsSync(target);
}

/** Parsed contents of every JSON-LD script on a page. */
export function jsonLd(page: Page): any[] {
  return page.doc
    .querySelectorAll('script[type="application/ld+json"]')
    .map((s) => JSON.parse(s.textContent));
}
