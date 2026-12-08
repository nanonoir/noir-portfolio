import type { CSSProperties } from "react";
import { Highlight } from "@/components/ui/raw/highlight";

type Token = { kind: "space"; text: string } | { kind: "word"; letters: string[]; start: number };

/** Words keep their letters together so a line never breaks inside one; `start` is the word's first letter index. */
function tokenize(text: string, start: number): { next: number; tokens: Token[] } {
  let next = start;
  const tokens = text
    .split(/(\s+)/)
    .filter((part) => part.length > 0)
    .map((part): Token => {
      if (/^\s+$/.test(part)) {
        return { kind: "space", text: part };
      }

      const letters = Array.from(part);
      const token: Token = { kind: "word", letters, start: next };
      next += letters.length;
      return token;
    });

  return { next, tokens };
}

function Tokens({ tokens }: { tokens: Token[] }) {
  return tokens.map((token, tokenIndex) =>
    token.kind === "space" ? (
      " "
    ) : (
      <span className="enter-word" key={tokenIndex}>
        {token.letters.map((letter, letterIndex) => (
          <span className="enter-char" key={letterIndex} style={{ "--i": token.start + letterIndex } as CSSProperties}>
            {letter}
          </span>
        ))}
      </span>
    ),
  );
}

/**
 * Text whose letters rise in one after another (`.enter-word`, `.enter-char`
 * in theme.css). An optional fragment sits under RAW's Highlight, which sweeps
 * in once that fragment's last letter has landed (`--highlight-letters`).
 * The split letters are presentation only: the element that holds this must
 * carry the plain sentence as its `aria-label`.
 */
export function StaggeredText({ highlight, text }: { highlight?: string; text: string }) {
  const highlightStart = highlight ? text.indexOf(highlight) : -1;
  const found = highlight !== undefined && highlightStart !== -1;
  const prefix = tokenize(found ? text.slice(0, highlightStart) : text, 0);
  const middle = tokenize(found ? highlight : "", prefix.next);
  const suffix = tokenize(found ? text.slice(highlightStart + highlight.length) : "", middle.next);

  return (
    <span aria-hidden="true">
      <Tokens tokens={prefix.tokens} />
      {middle.tokens.length > 0 ? (
        <Highlight as="span" className="highlight-after-letters" style={{ "--highlight-letters": middle.next } as CSSProperties}>
          <Tokens tokens={middle.tokens} />
        </Highlight>
      ) : null}
      <Tokens tokens={suffix.tokens} />
    </span>
  );
}
