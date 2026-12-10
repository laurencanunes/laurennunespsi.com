import { describe, expect, it } from "vitest";
import { SITE_URL } from "../src/consts";
import { existsInDist, pages } from "./dist";

const meta = (doc: Page["doc"], attr: string, key: string) =>
  doc.querySelector(`meta[${attr}="${key}"]`)?.getAttribute("content");

type Page = (typeof pages)[number];

describe("built pages", () => {
  it("include the homepage and the standalone pages", () => {
    const paths = pages.map((p) => p.path);
    expect(paths).toEqual(
      expect.arrayContaining(["/", "/sobre/", "/tela-seguro-petrobras/"]),
    );
  });
});

describe.each(pages.map((p) => [p.path, p] as const))("%s", (path, { doc }) => {
  it("is in Brazilian Portuguese", () => {
    expect(doc.querySelector("html")?.getAttribute("lang")).toBe("pt-BR");
  });

  it("has a title and a meta description", () => {
    expect(doc.querySelector("title")?.textContent.trim()).toBeTruthy();
    expect(meta(doc, "name", "description")?.trim()).toBeTruthy();
  });

  it("has one h1", () => {
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
  });

  it("has an absolute canonical URL with a trailing slash matching its path", () => {
    const canonicals = doc.querySelectorAll('link[rel="canonical"]');
    expect(canonicals).toHaveLength(1);
    expect(canonicals[0].getAttribute("href")).toBe(
      new URL(path, SITE_URL).href,
    );
  });

  it("has og:url equal to the canonical URL", () => {
    expect(meta(doc, "property", "og:url")).toBe(new URL(path, SITE_URL).href);
  });

  it("has Open Graph title and description", () => {
    expect(meta(doc, "property", "og:title")?.trim()).toBeTruthy();
    expect(meta(doc, "property", "og:description")?.trim()).toBeTruthy();
  });

  it("has an absolute og:image on this site that exists in the build", () => {
    const image = meta(doc, "property", "og:image");
    expect(image).toBeTruthy();
    const url = new URL(image!);
    expect(url.origin).toBe(SITE_URL);
    expect(existsInDist(url.pathname)).toBe(true);
  });

  it("gives every image alt text", () => {
    const missing = doc
      .querySelectorAll("img")
      .filter((img) => img.getAttribute("alt") === undefined)
      .map((img) => img.getAttribute("src"));
    expect(missing).toEqual([]);
  });
});
