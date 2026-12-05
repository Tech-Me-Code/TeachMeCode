import { blockSchema, type LessonBlock } from "@/domain/content/blocks";

export const CALLOUT_VARIANTS = ["info", "warning", "success", "danger"] as const;

export const EDITOR_BLOCK_TYPES = [
  "paragraph",
  "heading",
  "bulletListItem",
  "numberedListItem",
  "codeBlock",
  "quote",
  "divider",
  "callout",
  "image",
] as const;

const EDITOR_BLOCK_TYPE_SET = new Set<string>(EDITOR_BLOCK_TYPES);
const CALLOUT_VARIANT_SET = new Set<string>(CALLOUT_VARIANTS);

export type RawEditorBlock = {
  id: string;
  type: string;
  props?: Record<string, unknown>;
  content?: unknown;
  children?: RawEditorBlock[];
};

function sanitizeProps(type: string, rawProps: Record<string, unknown> | undefined) {
  const props = { ...(rawProps ?? {}) };

  if (type === "codeBlock") {
    // Les blocs de code du studio ne sont ni exécutables ni vérifiés en CI.
    props.language = "java";
    delete props.runnable;
    delete props.snippetId;
  }

  if (type === "callout" && !CALLOUT_VARIANT_SET.has(String(props.variant))) {
    props.variant = "info";
  }

  if (type === "image") {
    return {
      mediaId: typeof props.mediaId === "string" ? props.mediaId : "",
      alt: typeof props.alt === "string" ? props.alt : "",
      ...(typeof props.caption === "string" && props.caption.trim()
        ? { caption: props.caption }
        : {}),
    };
  }

  return props;
}

/**
 * Convertit un document BlockNote en blocs TeachMeCode autorisés.
 * Les blocs inconnus sont ignorés et les props dangereuses sont retirées.
 */
export function sanitizeEditorBlocks(blocks: readonly RawEditorBlock[]): LessonBlock[] {
  const result: LessonBlock[] = [];

  for (const block of blocks) {
    if (!EDITOR_BLOCK_TYPE_SET.has(block.type)) {
      continue;
    }

    const candidate = {
      id: block.id,
      type: block.type,
      props: sanitizeProps(block.type, block.props),
      content: block.content ?? [],
      children: block.children ? sanitizeEditorBlocks(block.children) : [],
    };

    if (block.type === "image") {
      if (typeof candidate.props.mediaId === "string" && candidate.props.mediaId) {
        result.push(candidate as unknown as LessonBlock);
      }
      continue;
    }

    const parsed = blockSchema.safeParse(candidate);

    if (parsed.success) {
      result.push(parsed.data);
    }
  }

  return result;
}

export function isEditorBlock(block: LessonBlock): boolean {
  return EDITOR_BLOCK_TYPE_SET.has(block.type);
}
