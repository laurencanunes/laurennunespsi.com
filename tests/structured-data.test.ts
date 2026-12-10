import { describe, expect, it } from "vitest";
import { PERSON_ID, PRACTICE_ID } from "../src/schema";
import { jsonLd, pageByPath, pages } from "./dist";

/** Every object in a JSON-LD document, nested ones included. */
function nodes(value: unknown): Record<string, any>[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (value && typeof value === "object") {
    return [
      value as Record<string, any>,
      ...Object.values(value).flatMap(nodes),
    ];
  }
  return [];
}

const types = (node: Record<string, any>) => [node["@type"]].flat();

describe("JSON-LD", () => {
  it.each(pages.map((p) => [p.path, p] as const))(
    "%s has valid JSON-LD with a schema.org context",
    (_, page) => {
      const docs = jsonLd(page);
      expect(docs.length).toBeGreaterThan(0);
      for (const doc of docs)
        expect(doc["@context"]).toBe("https://schema.org");
    },
  );

  it("defines the practice on the homepage and Lauren on /sobre/", () => {
    const home = nodes(jsonLd(pageByPath("/")!));
    const about = nodes(jsonLd(pageByPath("/sobre/")!));
    expect(home.some((n) => n["@id"] === PRACTICE_ID && n.description)).toBe(
      true,
    );
    expect(about.some((n) => n["@id"] === PERSON_ID && n.jobTitle)).toBe(true);
  });

  it("only references IDs that are defined on some page", () => {
    const all = pages.flatMap((p) => nodes(jsonLd(p)));
    const ids = new Set(all.map((n) => n["@id"]).filter(Boolean));
    expect([...ids].sort()).toEqual([PERSON_ID, PRACTICE_ID].sort());
    for (const n of all.filter((n) => n["@id"])) {
      // A reference must carry type, name and url (see src/schema.ts).
      expect(n, n["@id"]).toMatchObject({
        "@type": expect.anything(),
        name: expect.any(String),
        url: expect.any(String),
      });
    }
  });

  it("lists the same questions in FAQPage as the FAQ section shows", () => {
    const home = pageByPath("/")!;
    const faqPage = nodes(jsonLd(home)).find((n) =>
      types(n).includes("FAQPage"),
    );
    expect(faqPage).toBeDefined();

    const schemaQuestions = faqPage!.mainEntity.map((q: any) => q.name);
    const shownQuestions = home.doc
      .querySelectorAll("#faq details summary")
      .map((s) => s.childNodes[0].textContent.trim());

    expect(schemaQuestions.length).toBeGreaterThan(0);
    expect(schemaQuestions).toEqual(shownQuestions);
    for (const q of faqPage!.mainEntity) {
      expect(q.acceptedAnswer?.text?.trim()).toBeTruthy();
    }
  });
});
