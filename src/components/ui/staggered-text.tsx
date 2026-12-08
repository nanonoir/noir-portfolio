import type { CSSProperties } from "react";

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
 * in theme.css), with an optional fragment in italic and in the second tone.
 * The split letters are presentation only: the element that holds this must
 * carry the plain sentence as its `aria-label`.
 */
export function StaggeredText({ italic, text }: { italic?: string; text: string }) {
  const italicStart = italic ? text.indexOf(italic) : -1;
  const found = italic !== undefined && italicStart !== -1;
  const prefix = tokenize(found ? text.slice(0, italicStart) : text, 0);
  const middle = tokenize(found ? italic : "", prefix.next);
  const suffix = tokenize(found ? text.slice(italicStart + italic.length) : "", middle.next);

  return (
    <span aria-hidden="true">
      <Tokens tokens={prefix.tokens} />
      {middle.tokens.length > 0 ? (
        <em className="font-normal italic text-muted-foreground">
          <Tokens tokens={middle.tokens} />
        </em>
      ) : null}
      <Tokens tokens={suffix.tokens} />
    </span>
  );
}
