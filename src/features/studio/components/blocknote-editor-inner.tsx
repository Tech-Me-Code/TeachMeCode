"use client";

import { useEffect, useRef } from "react";
import { BlockNoteSchema, defaultBlockSpecs, type PartialBlock } from "@blocknote/core";
import {
  createReactBlockSpec,
  useCreateBlockNote,
  type ReactCustomBlockRenderProps,
} from "@blocknote/react";
import { BlockNoteView } from "@blocknote/shadcn";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { LessonBlock } from "@/domain/content/blocks";
import {
  CALLOUT_VARIANTS,
  sanitizeEditorBlocks,
  type RawEditorBlock,
} from "../lesson-blocks";

const calloutConfig = {
  type: "callout",
  propSchema: {
    variant: { default: "info" },
  },
  content: "inline",
} as const;

function CalloutRender({
  block,
  editor,
  contentRef,
}: ReactCustomBlockRenderProps<typeof calloutConfig>) {
  const t = useTranslations("studio.editor");

  return (
    <aside
      data-variant={block.props.variant}
      className="border-border/70 bg-muted/30 my-2 w-full rounded-lg border p-3"
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="text-xs font-semibold">{t("calloutLabel")}</span>
        <select
          value={block.props.variant}
          onChange={(event) =>
            editor.updateBlock(block, {
              props: { variant: event.target.value },
            })
          }
          className="border-input bg-background h-7 rounded border px-2 text-xs"
          aria-label={t("calloutVariant")}
        >
          {CALLOUT_VARIANTS.map((variant) => (
            <option key={variant} value={variant}>
              {t(`calloutVariants.${variant}`)}
            </option>
          ))}
        </select>
      </div>
      <div ref={contentRef} />
    </aside>
  );
}

const calloutBlock = createReactBlockSpec(calloutConfig, {
  render: CalloutRender,
});

const schema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: defaultBlockSpecs.paragraph,
    heading: defaultBlockSpecs.heading,
    bulletListItem: defaultBlockSpecs.bulletListItem,
    numberedListItem: defaultBlockSpecs.numberedListItem,
    codeBlock: defaultBlockSpecs.codeBlock,
    quote: defaultBlockSpecs.quote,
    divider: defaultBlockSpecs.divider,
    callout: calloutBlock(),
  },
});

function toPartialBlocks(blocks: readonly LessonBlock[]): PartialBlock[] {
  const converted = sanitizeEditorBlocks(blocks as unknown as RawEditorBlock[]);

  if (converted.length === 0) {
    return [{ type: "paragraph", content: [] }];
  }

  return converted as unknown as PartialBlock[];
}

export default function BlockNoteEditorInner({
  initialBlocks,
  onChange,
}: {
  initialBlocks: readonly LessonBlock[];
  onChange: (blocks: LessonBlock[]) => void;
}) {
  const t = useTranslations("studio.editor");
  const editor = useCreateBlockNote({
    schema,
    initialContent: toPartialBlocks(initialBlocks),
  });
  const lastJson = useRef(
    JSON.stringify(sanitizeEditorBlocks(initialBlocks as unknown as RawEditorBlock[])),
  );

  useEffect(() => {
    const element = editor.domElement;

    if (!element) {
      return;
    }

    element.setAttribute("aria-label", t("contentTitle"));
    return () => element.removeAttribute("aria-label");
  }, [editor, t]);

  function handleChange() {
    const next = sanitizeEditorBlocks(editor.document as unknown as RawEditorBlock[]);
    const json = JSON.stringify(next);

    if (json === lastJson.current) {
      return;
    }

    lastJson.current = json;
    onChange(next);
  }

  function insertCallout() {
    try {
      const current = editor.getTextCursorPosition().block;
      editor.insertBlocks(
        [{ type: "callout", props: { variant: "info" }, content: [] }],
        current,
        "after",
      );
    } catch {
      editor.insertBlocks(
        [{ type: "callout", props: { variant: "info" }, content: [] }],
        editor.document[0]!,
        "after",
      );
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <Button type="button" variant="outline" size="sm" onClick={insertCallout}>
          {t("insertCallout")}
        </Button>
      </div>
      <div className="border-border/70 rounded-lg border p-2">
        <BlockNoteView editor={editor} onChange={handleChange} />
      </div>
    </div>
  );
}
