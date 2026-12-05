import { describe, expect, it } from "vitest";
import {
  blockSchema,
  codeBlockToText,
  inlineContentToText,
  lessonBlocksSchema,
  type InlineContent,
} from "./blocks";

describe("lesson blocks", () => {
  it("accepts a paragraph with a safe link", () => {
    const block = {
      id: "b1",
      type: "paragraph",
      content: [
        { type: "text", text: "Voir " },
        {
          type: "link",
          href: "https://example.org/java",
          content: [{ type: "text", text: "la documentation" }],
        },
      ],
    };

    expect(blockSchema.safeParse(block).success).toBe(true);
    expect(inlineContentToText(block.content as InlineContent[])).toBe("Voir la documentation");
  });

  it("rejects unsafe links", () => {
    const block = {
      id: "b1",
      type: "paragraph",
      content: [
        {
          type: "link",
          href: "javascript:alert(1)",
          content: [{ type: "text", text: "clique" }],
        },
      ],
    };

    expect(blockSchema.safeParse(block).success).toBe(false);
  });

  it("rejects unknown block types", () => {
    expect(blockSchema.safeParse({ id: "b1", type: "html", content: [] }).success).toBe(false);
  });

  it("requires a snippet id for runnable code", () => {
    const runnableWithoutSnippet = {
      id: "b1",
      type: "codeBlock",
      props: { language: "java", runnable: true },
      content: [{ type: "text", text: "System.out.println(1);" }],
    };

    expect(blockSchema.safeParse(runnableWithoutSnippet).success).toBe(false);
  });

  it("extracts code from a code block", () => {
    const parsed = blockSchema.parse({
      id: "b1",
      type: "codeBlock",
      props: { language: "java", filename: "Main.java", runnable: true, snippetId: "hello" },
      content: [{ type: "text", text: "System.out.println(1);" }],
    });

    if (parsed.type !== "codeBlock") {
      throw new Error("Expected code block");
    }

    expect(codeBlockToText(parsed)).toBe("System.out.println(1);");
  });

  it("requires at least one block per lesson", () => {
    expect(lessonBlocksSchema.safeParse([]).success).toBe(false);
  });
});
