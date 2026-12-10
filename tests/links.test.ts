import { describe, expect, it } from "vitest";
import {
  CRP,
  GOOGLE_REVIEWS_URL,
  INSTAGRAM_URL,
  TELA_WHATSAPP_URL,
  WHATSAPP_AD_URLS,
  WHATSAPP_URL,
} from "../src/consts";
import { existsInDist, pageByPath, pages } from "./dist";

const attrs = (page: (typeof pages)[number], selector: string, attr: string) =>
  page.doc
    .querySelectorAll(selector)
    .map((el) => el.getAttribute(attr))
    .filter((v): v is string => !!v);

/** URLs listed in a srcset attribute. */
const srcsetUrls = (srcset: string) =>
  srcset.split(",").map((part) => part.trim().split(/\s+/)[0]);

describe.each(pages.map((p) => [p.path, p] as const))("%s", (path, page) => {
  const hrefs = attrs(page, "[href]", "href");

  it("links only to pages and assets that exist in the build", () => {
    const local = [
      ...hrefs,
      ...attrs(page, "[src]", "src"),
      ...attrs(page, "[srcset]", "srcset").flatMap(srcsetUrls),
    ].filter((url) => url.startsWith("/") && !url.startsWith("//"));

    const broken = local.filter((url) => !existsInDist(url));
    expect(broken).toEqual([]);
  });

  it("uses trailing slashes on internal page links", () => {
    const pageLinks = attrs(page, "a[href]", "href")
      .filter((url) => url.startsWith("/") && !url.startsWith("//"))
      .map((url) => url.split("#")[0].split("?")[0])
      .filter((p) => p && !/\.[a-z0-9]+$/i.test(p));
    expect(pageLinks.filter((p) => !p.endsWith("/"))).toEqual([]);
  });

  it("points fragment links at ids that exist on the target page", () => {
    const missing = hrefs
      .filter((url) => url.includes("#") && !/^[a-z]+:/i.test(url))
      .filter((url) => {
        const [target, id] = url.split("#");
        if (!id) return false;
        const targetPage = target ? pageByPath(target) : page;
        return !targetPage?.doc.getElementById(id);
      });
    expect(missing).toEqual([]);
  });

  it("only uses the WhatsApp links defined in consts.ts", () => {
    const allowed = new Set([
      WHATSAPP_URL,
      TELA_WHATSAPP_URL,
      ...Object.values(WHATSAPP_AD_URLS),
    ]);
    const whatsapp = hrefs.filter((url) => /wa\.me|whatsapp\.com/.test(url));
    expect(whatsapp.length).toBeGreaterThan(0);
    expect(whatsapp.filter((url) => !allowed.has(url))).toEqual([]);
  });

  it("only uses the Instagram link defined in consts.ts", () => {
    const instagram = hrefs.filter((url) => url.includes("instagram.com"));
    expect(instagram.filter((url) => url !== INSTAGRAM_URL)).toEqual([]);
  });

  it("opens external links safely in a new tab", () => {
    const unsafe = page.doc
      .querySelectorAll('a[target="_blank"]')
      .filter((a) => !/noopener|noreferrer/.test(a.getAttribute("rel") ?? ""))
      .map((a) => a.getAttribute("href"));
    expect(unsafe).toEqual([]);
  });

  it("shows the CRP registration", () => {
    expect(page.doc.textContent).toContain(CRP);
  });
});

describe("homepage", () => {
  const home = pageByPath("/")!;

  it("links to the Google reviews from consts.ts", () => {
    expect(attrs(home, "a[href]", "href")).toContain(GOOGLE_REVIEWS_URL);
  });

  it("keeps the section ids the nav and footer rely on", () => {
    for (const id of ["sobre", "demandas", "como-funciona", "faq", "contato"]) {
      expect(home.doc.getElementById(id), `#${id}`).not.toBeNull();
    }
  });
});
