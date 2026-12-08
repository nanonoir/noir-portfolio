import { Fragment } from "react";

function escapePattern(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Editorial emphasis: the paragraph sits on the muted colour and the listed
 * phrases read in full ink. It is a visual hierarchy only, so the phrases are
 * plain spans and the sentence is announced as written.
 */
export function Emphasis({ phrases, text }: { phrases?: readonly string[]; text: string }) {
  if (!phrases || phrases.length === 0) {
    return text;
  }

  const pattern = new RegExp(`(${phrases.map(escapePattern).join("|")})`, "g");

  return text.split(pattern).map((part, index) =>
    phrases.includes(part) ? (
      <span className="text-foreground" key={index}>
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
