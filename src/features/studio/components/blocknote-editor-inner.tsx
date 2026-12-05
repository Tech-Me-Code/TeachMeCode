"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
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
import { uploadMediaAction } from "@/features/media/actions";
import { CALLOUT_VARIANTS, sanitizeEditorBlocks, type RawEditorBlock } from "../lesson-blocks";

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

const imageConfig = {
  type: "image",
  propSchema: {
    mediaId: { default: "" },
    alt: { default: "" },
    caption: { default: "" },
  },
  content: "none",
} as const;

function ImageRender({ block, editor }: ReactCustomBlockRenderProps<typeof imageConfig>) {
  const t = useTranslations("studio.editor");
  const [alt, setAlt] = useState(block.props.alt);
  const [caption, setCaption] = useState(block.props.caption);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function updateAlt(value: string) {
    setAlt(value);
    editor.updateBlock(block, { props: { alt: value } });
  }

  function updateCaption(value: string) {
    setCaption(value);
    editor.updateBlock(block, { props: { caption: value } });
  }

  function handleFile(file: File | undefined) {
    if (!file) {
      return;
    }

    startTransition(async () => {
      setError(null);
      const formData = new FormData();
      formData.set("file", file);
      formData.set("alt", alt);
      const result = await uploadMediaAction(formData);

      if (!result.ok) {
        setError(result.message);
        return;
      }

      editor.updateBlock(block, {
        props: { mediaId: result.id, alt, caption },
      });
    });
  }

  return (
    <figure className="border-border/70 bg-muted/20 my-2 flex w-full flex-col gap-3 rounded-lg border p-3">
      {block.props.mediaId ? (
        <div className="bg-muted relative aspect-video w-full overflow-hidden rounded border">
          <Image
            src={`/api/media/${block.props.mediaId}`}
            alt={block.props.alt || t("imagePreview")}
            fill
            sizes="(min-width: 1024px) 640px, 100vw"
            className="object-contain"
            unoptimized
          />
        </div>
      ) : (
        <p className="text-muted-foreground text-xs">{t("imageChoose")}</p>
      )}

      <label className="grid gap-1 text-xs">
        {t("imageAlt")}
        <input
          value={alt}
          onChange={(event) => updateAlt(event.target.value)}
          maxLength={300}
          className="border-input bg-background h-8 rounded border px-2 text-sm"
        />
        <span className="text-muted-foreground">{t("imageAltHint")}</span>
      </label>

      <label className="grid gap-1 text-xs">
        {t("imageCaption")}
        <input
          value={caption}
          onChange={(event) => updateCaption(event.target.value)}
          maxLength={500}
          className="border-input bg-background h-8 rounded border px-2 text-sm"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label={block.props.mediaId ? t("imageReplace") : t("imageChoose")}
          disabled={pending}
          onChange={(event) => handleFile(event.target.files?.[0])}
          className="text-muted-foreground max-w-full text-xs"
        />
        {pending ? <span className="text-xs">{t("imageUploading")}</span> : null}
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-xs">
          {error || t("imageUploadError")}
        </p>
      ) : null}
    </figure>
  );
}

const imageBlock = createReactBlockSpec(imageConfig, {
  render: ImageRender,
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
    image: imageBlock(),
  },
});

type EditorPartialBlock = PartialBlock<
  typeof schema.blockSchema,
  typeof schema.inlineContentSchema,
  typeof schema.styleSchema
>;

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

  function insertAfterCursor(block: EditorPartialBlock) {
    try {
      const current = editor.getTextCursorPosition().block;
      editor.insertBlocks([block], current, "after");
    } catch {
      editor.insertBlocks([block], editor.document[0]!, "after");
    }
  }

  function insertCallout() {
    insertAfterCursor({ type: "callout", props: { variant: "info" }, content: [] });
  }

  function insertImage() {
    insertAfterCursor({ type: "image", props: { mediaId: "", alt: "", caption: "" } });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={insertCallout}>
          {t("insertCallout")}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={insertImage}>
          {t("insertImage")}
        </Button>
      </div>
      <div className="border-border/70 rounded-lg border p-2">
        <BlockNoteView editor={editor} onChange={handleChange} />
      </div>
    </div>
  );
}
