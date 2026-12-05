export type JavaTokenKind =
  "plain" | "keyword" | "type" | "string" | "comment" | "number" | "punctuation";

export type JavaToken = {
  kind: JavaTokenKind;
  value: string;
};

const KEYWORDS = new Set([
  "abstract",
  "assert",
  "break",
  "case",
  "catch",
  "class",
  "const",
  "continue",
  "default",
  "do",
  "else",
  "enum",
  "extends",
  "final",
  "finally",
  "for",
  "goto",
  "if",
  "implements",
  "import",
  "instanceof",
  "interface",
  "native",
  "new",
  "package",
  "private",
  "protected",
  "public",
  "return",
  "static",
  "strictfp",
  "super",
  "switch",
  "synchronized",
  "this",
  "throw",
  "throws",
  "transient",
  "try",
  "volatile",
  "while",
  "true",
  "false",
  "null",
]);

const TYPES = new Set([
  "boolean",
  "byte",
  "char",
  "double",
  "float",
  "int",
  "long",
  "short",
  "void",
  "String",
  "System",
]);

function isIdentifierStart(char: string): boolean {
  return /[A-Za-z_$]/.test(char);
}

function isIdentifierPart(char: string): boolean {
  return /[A-Za-z0-9_$]/.test(char);
}

/**
 * Tokenise un extrait Java pour la coloration côté serveur.
 *
 * Le tokenizer est volontairement simple : il ne remplace pas un compilateur,
 * mais il couvre les commentaires, les chaînes, les nombres, les mots-clés et
 * les types utilisés dans les leçons. Les valeurs restent des chaînes rendues
 * par React, jamais du HTML.
 */
export function tokenizeJava(source: string): JavaToken[] {
  const tokens: JavaToken[] = [];
  let index = 0;
  let plainBuffer = "";

  function flushPlain(): void {
    if (plainBuffer.length > 0) {
      tokens.push({ kind: "plain", value: plainBuffer });
      plainBuffer = "";
    }
  }

  function push(kind: JavaTokenKind, value: string): void {
    flushPlain();
    tokens.push({ kind, value });
  }

  while (index < source.length) {
    const char = source[index]!;
    const next = source[index + 1];

    if (char === "/" && next === "/") {
      const end = source.indexOf("\n", index);
      const stop = end === -1 ? source.length : end;
      push("comment", source.slice(index, stop));
      index = stop;
      continue;
    }

    if (char === "/" && next === "*") {
      const end = source.indexOf("*/", index + 2);
      const stop = end === -1 ? source.length : end + 2;
      push("comment", source.slice(index, stop));
      index = stop;
      continue;
    }

    if (char === '"' || char === "'") {
      const quote = char;
      let stop = index + 1;

      while (stop < source.length) {
        if (source[stop] === "\\") {
          stop += 2;
          continue;
        }

        if (source[stop] === quote) {
          stop += 1;
          break;
        }

        stop += 1;
      }

      push("string", source.slice(index, stop));
      index = stop;
      continue;
    }

    if (/\d/.test(char)) {
      let stop = index + 1;
      while (stop < source.length && /[\d._]/.test(source[stop]!)) {
        stop += 1;
      }
      push("number", source.slice(index, stop));
      index = stop;
      continue;
    }

    if (isIdentifierStart(char)) {
      let stop = index + 1;
      while (stop < source.length && isIdentifierPart(source[stop]!)) {
        stop += 1;
      }

      const word = source.slice(index, stop);
      if (TYPES.has(word)) {
        push("type", word);
      } else if (KEYWORDS.has(word)) {
        push("keyword", word);
      } else {
        push("plain", word);
      }
      index = stop;
      continue;
    }

    if (/[{}()[\];,.=+\-*/%<>!&|?:]/.test(char)) {
      push("punctuation", char);
      index += 1;
      continue;
    }

    plainBuffer += char;
    index += 1;
  }

  flushPlain();
  return tokens;
}
