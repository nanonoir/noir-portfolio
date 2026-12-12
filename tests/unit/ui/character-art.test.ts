import { readFileSync } from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CharacterArt } from "@/components/ui/interactive-character/character-art";

const PATH_ATTRIBUTES = ["d", "fill", "stroke", "stroke-width", "fill-rule", "stroke-linecap", "stroke-linejoin"];

const source = readFileSync(path.resolve(process.cwd(), "public/noir-character.svg"), "utf8");
const rendered = renderToStaticMarkup(createElement(CharacterArt));

function readPaths(markup: string) {
  return [...markup.matchAll(/<path\b([^>]*?)\/?>/g)].map((match) => {
    const attributes = new Map<string, string>();
    for (const attribute of (match[1] ?? "").matchAll(/([\w:-]+)="([^"]*)"/g)) {
      attributes.set(attribute[1] ?? "", attribute[2] ?? "");
    }
    return PATH_ATTRIBUTES.map((name) => [name, attributes.get(name) ?? null] as const);
  });
}

describe("character art", () => {
  it("keeps every path of the source SVG, in paint order, attribute for attribute", () => {
    const sourcePaths = readPaths(source);

    expect(sourcePaths.length).toBeGreaterThan(20);
    expect(readPaths(rendered)).toEqual(sourcePaths);
  });

  it("turns every source id into a data-part and leaves no id", () => {
    const ids = [...source.matchAll(/\sid="([^"]+)"/g)]
      .map((match) => match[1] ?? "")
      .filter((id) => id !== "noir-title" && id !== "noir-desc");
    const parts = [...rendered.matchAll(/data-part="([^"]+)"/g)].map((match) => match[1]);

    expect(ids.length).toBeGreaterThan(20);
    expect(parts).toEqual(ids);
    expect(rendered).not.toMatch(/\sid=/);
  });

  it("uses the source viewBox and hides the eyelids at rest", () => {
    expect(rendered).toContain('viewBox="0 130 1122 1170"');
    expect(rendered).toMatch(/data-part="left-eyelid" opacity="0"/);
    expect(rendered).toMatch(/data-part="right-eyelid" opacity="0"/);
  });
});
