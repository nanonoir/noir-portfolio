import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { SUPPORTED_LOCALES } from "@/i18n/locales";
import { getMessagesForLocale } from "@/i18n/messages";

function collectMessagePaths(value: unknown, prefix = ""): Array<{ path: string; text: string }> {
  if (typeof value === "string") {
    return [{ path: prefix, text: value }];
  }
  if (Array.isArray(value)) {
    return [];
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) =>
      collectMessagePaths(nested, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [];
}

function dummyValuesFor(text: string): Record<string, string | number> {
  const values: Record<string, string | number> = {};
  for (const match of text.matchAll(/\{([a-zA-Z0-9_]+)(?:,[^}]*)?\}/g)) {
    values[match[1]] = 1;
  }
  return values;
}

describe("ICU message syntax validity", () => {
  for (const locale of SUPPORTED_LOCALES) {
    it(`compiles and formats every ${locale} message cleanly`, () => {
      const messages = getMessagesForLocale(locale);
      const errors: string[] = [];
      const t = createTranslator({
        locale,
        messages,
        onError(error) {
          errors.push(`${error.code}: ${error.message}`);
        },
      });

      const entries = collectMessagePaths(messages);
      expect(entries.length).toBeGreaterThan(100);

      for (const { path, text } of entries) {
        const formatted = (t as (key: string, values?: Record<string, string | number>) => string)(
          path,
          dummyValuesFor(text),
        );
        expect(typeof formatted).toBe("string");
      }

      expect(errors).toEqual([]);
    });
  }
});
