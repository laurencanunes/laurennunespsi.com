import { readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { describe, expect, it } from "vitest";
import { existsInDist, pages } from "./dist";

const BLOG_DIR = join(import.meta.dirname, "..", "src", "content", "blog");

/** Each post's public slug and draft flag, read from its frontmatter. */
const posts = readdirSync(BLOG_DIR)
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const source = readFileSync(join(BLOG_DIR, file), "utf8");
    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
    const field = (name: string) =>
      frontmatter
        .match(new RegExp(`^${name}:\\s*(.+)$`, "m"))?.[1]
        .trim()
        .replace(/^['"]|['"]$/g, "");
    return {
      file,
      slug: field("slug") ?? basename(file, ".md"),
      draft: field("draft") === "true",
    };
  });

const published = posts.filter((p) => !p.draft);

describe("blog", () => {
  it.each(posts.filter((p) => p.draft).map((p) => [p.file, p] as const))(
    "does not build draft %s",
    (_, post) => {
      expect(existsInDist(`/blog/${post.slug}/`)).toBe(false);
    },
  );

  it.each(published.map((p) => [p.file, p] as const))(
    "builds published post %s",
    (_, post) => {
      expect(existsInDist(`/blog/${post.slug}/`)).toBe(true);
    },
  );

  it("builds /blog/ only when there is a published post", () => {
    expect(existsInDist("/blog/")).toBe(published.length > 0);
  });

  it("is not linked from any page while nothing is published", () => {
    if (published.length > 0) return;
    const linking = pages.filter((p) =>
      p.doc
        .querySelectorAll("a[href]")
        .some((a) => a.getAttribute("href")!.startsWith("/blog")),
    );
    expect(linking.map((p) => p.path)).toEqual([]);
  });
});
