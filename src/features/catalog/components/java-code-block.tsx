import { Badge } from "@/components/ui/badge";
import { tokenizeJava, type JavaTokenKind } from "@/domain/content/java-highlight";

const TOKEN_CLASSES: Record<JavaTokenKind, string> = {
  plain: "text-foreground",
  keyword: "text-purple-800 dark:text-purple-300",
  type: "text-sky-800 dark:text-sky-300",
  string: "text-emerald-800 dark:text-emerald-300",
  comment: "text-muted-foreground italic",
  number: "text-amber-800 dark:text-amber-300",
  punctuation: "text-muted-foreground",
};

export function JavaCodeBlock({
  code,
  filename,
  runnable,
  verifiedLabel,
  codeLabel,
}: {
  code: string;
  filename?: string;
  runnable?: boolean;
  verifiedLabel: string;
  codeLabel: string;
}) {
  const tokens = tokenizeJava(code);

  return (
    <figure className="border-border/70 bg-muted/30 my-6 overflow-hidden rounded-lg border">
      <figcaption className="border-border/70 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
        <span className="text-muted-foreground font-mono text-xs">{filename ?? codeLabel}</span>
        {runnable ? <Badge variant="secondary">{verifiedLabel}</Badge> : null}
      </figcaption>
      <pre
        tabIndex={0}
        aria-label={filename ?? codeLabel}
        className="focus-visible:ring-ring/50 overflow-x-auto p-4 text-sm leading-relaxed focus-visible:ring-2 focus-visible:outline-none"
      >
        <code className="font-mono" data-language="java">
          {tokens.map((token, index) => (
            <span key={`${index}-${token.kind}`} className={TOKEN_CLASSES[token.kind]}>
              {token.value}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
