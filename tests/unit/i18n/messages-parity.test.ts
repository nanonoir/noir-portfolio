import { describe, expect, it } from "vitest";
import { projects, stackCategories } from "@/data/content";
import { SUPPORTED_LOCALES } from "@/i18n/locales";
import { getMessagesForLocale, pickClientMessages } from "@/i18n/messages";

function collectLeafStrings(value: unknown, prefix = ""): Array<[string, string]> {
  if (typeof value === "string") {
    return [[prefix, value]];
  }
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => collectLeafStrings(entry, `${prefix}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) =>
      collectLeafStrings(nested, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
}

function extractPlaceholders(message: string): string[] {
  const matches = message.matchAll(/\{([a-zA-Z0-9_]+)(?:,[^}]*)?\}/g);
  return Array.from(new Set(Array.from(matches, (match) => match[1]))).sort();
}

describe("i18n message catalogs parity", () => {
  const esMessages = getMessagesForLocale("es");
  const enMessages = getMessagesForLocale("en");

  it("keeps identical keys and array lengths across es and en", () => {
    const esLeaves = collectLeafStrings(esMessages);
    const enLeaves = collectLeafStrings(enMessages);

    expect(esLeaves.map(([key]) => key)).toEqual(enLeaves.map(([key]) => key));
  });

  it("keeps matching ICU placeholder arguments across es and en", () => {
    const esMap = new Map(collectLeafStrings(esMessages));
    const enMap = new Map(collectLeafStrings(enMessages));

    for (const [key, esText] of esMap) {
      const enText = enMap.get(key) ?? "";
      expect(extractPlaceholders(enText), `placeholder mismatch at ${key}`).toEqual(
        extractPlaceholders(esText),
      );
    }
  });

  it("provides copy for every project ID, media altKey, and stack category in every locale", () => {
    for (const locale of SUPPORTED_LOCALES) {
      const catalog = getMessagesForLocale(locale);

      for (const project of projects) {
        const entry = catalog.projects.items[project.id];
        expect(entry.tag.trim().length, `${locale}:${project.id}:tag`).toBeGreaterThan(0);
        expect(entry.description.trim().length, `${locale}:${project.id}:description`).toBeGreaterThan(0);

        const altMap = entry.mediaAlt as Record<string, string>;
        for (const media of project.media) {
          expect(altMap[media.altKey]?.trim().length, `${locale}:${project.id}:alt:${media.altKey}`).toBeGreaterThan(0);
        }
      }

      for (const category of stackCategories) {
        expect(
          catalog.stack.categories[category.id].trim().length,
          `${locale}:stack:${category.id}`,
        ).toBeGreaterThan(0);
      }
    }
  });

  it("scopes client messages without leaking server-only or private namespaces", () => {
    const heroOnly = pickClientMessages(esMessages, ["hero"]);
    expect(Object.keys(heroOnly)).toEqual(["hero"]);
    expect("meta" in heroOnly).toBe(false);
    expect("meet" in heroOnly).toBe(false);

    const contactSlice = pickClientMessages(esMessages, ["contact", "forms", "meeting", "modals"]);
    expect(Object.keys(contactSlice).sort()).toEqual(["contact", "forms", "meeting", "modals"]);
    expect("meet" in contactSlice).toBe(false);
    expect("meta" in contactSlice).toBe(false);
  });
});
