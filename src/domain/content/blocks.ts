import { z } from "zod";
import { languageIdSchema } from "@/domain/languages/registry";
import { attributionSchema, contentKeySchema } from "./common";
import { CONTENT_LIMITS } from "./limits";

export const inlineTextStylesSchema = z
  .object({
    bold: z.boolean().optional(),
    italic: z.boolean().optional(),
    underline: z.boolean().optional(),
    strike: z.boolean().optional(),
    code: z.boolean().optional(),
  })
  .loose();

export type InlineTextStyles = z.infer<typeof inlineTextStylesSchema>;

export type InlineText = {
  type: "text";
  text: string;
  styles?: InlineTextStyles;
};

export type InlineLink = {
  type: "link";
  href: string;
  content: InlineText[];
};

export type InlineContent = InlineText | InlineLink;

export function isSafeHref(href: string): boolean {
  try {
    const url = new URL(href);
    return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}

export const inlineTextSchema = z
  .object({
    type: z.literal("text"),
    text: z.string().min(1).max(CONTENT_LIMITS.inlineTextMax),
    styles: inlineTextStylesSchema.optional(),
  })
  .loose();

export const inlineLinkSchema = z
  .object({
    type: z.literal("link"),
    href: z
      .string()
      .min(1)
      .max(CONTENT_LIMITS.linkMaxLength)
      .refine(isSafeHref, "Les liens doivent utiliser http, https ou mailto."),
    content: z.array(inlineTextSchema).min(1).max(CONTENT_LIMITS.inlineMax),
  })
  .loose();

export const inlineContentSchema = z.discriminatedUnion("type", [
  inlineTextSchema,
  inlineLinkSchema,
]);

export type LessonBlock =
  | ParagraphBlock
  | HeadingBlock
  | BulletListItemBlock
  | NumberedListItemBlock
  | CodeBlock
  | QuoteBlock
  | CalloutBlock
  | ImageBlock
  | DividerBlock
  | ExerciseRefBlock;

type BlockChildren = LessonBlock[];

export type ParagraphBlock = {
  id: string;
  type: "paragraph";
  content: InlineContent[];
  props?: Record<string, unknown>;
  children?: BlockChildren;
};

export type HeadingBlock = {
  id: string;
  type: "heading";
  props: { level: 1 | 2 | 3 } & Record<string, unknown>;
  content: InlineContent[];
  children?: BlockChildren;
};

export type BulletListItemBlock = {
  id: string;
  type: "bulletListItem";
  content: InlineContent[];
  props?: Record<string, unknown>;
  children?: BlockChildren;
};

export type NumberedListItemBlock = {
  id: string;
  type: "numberedListItem";
  content: InlineContent[];
  props?: Record<string, unknown>;
  children?: BlockChildren;
};

export type CodeBlock = {
  id: string;
  type: "codeBlock";
  props: {
    language: "java";
    filename?: string;
    runnable?: boolean;
    snippetId?: string;
  } & Record<string, unknown>;
  content: InlineContent[];
  children?: BlockChildren;
};

export type QuoteBlock = {
  id: string;
  type: "quote";
  content: InlineContent[];
  props?: Record<string, unknown>;
  children?: BlockChildren;
};

export type CalloutBlock = {
  id: string;
  type: "callout";
  props: {
    variant: "info" | "warning" | "success" | "danger";
  } & Record<string, unknown>;
  content: InlineContent[];
  children?: BlockChildren;
};

export type ImageBlock = {
  id: string;
  type: "image";
  props: {
    mediaId: string;
    alt: string;
    caption?: string;
  } & Record<string, unknown>;
};

export type DividerBlock = {
  id: string;
  type: "divider";
  props?: Record<string, unknown>;
  children?: BlockChildren;
};

export type ExerciseRefBlock = {
  id: string;
  type: "exerciseRef";
  props: {
    exerciseKey?: string;
    exerciseVersionId?: string;
    required: boolean;
    showHints: boolean;
    attribution?: z.infer<typeof attributionSchema>;
  } & Record<string, unknown>;
};

const blockIdSchema = z.string().min(1).max(80);

const childrenSchema = z
  .array(z.lazy(() => blockSchema))
  .max(CONTENT_LIMITS.nestedBlocksMax)
  .optional();

const paragraphSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("paragraph"),
    content: z.array(inlineContentSchema).max(CONTENT_LIMITS.inlineMax),
    props: z.record(z.string(), z.unknown()).optional(),
    children: childrenSchema,
  })
  .loose();

const headingSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("heading"),
    props: z
      .object({
        level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
      })
      .loose(),
    content: z.array(inlineContentSchema).min(1).max(CONTENT_LIMITS.inlineMax),
    children: childrenSchema,
  })
  .loose();

const bulletListItemSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("bulletListItem"),
    content: z.array(inlineContentSchema).max(CONTENT_LIMITS.inlineMax),
    props: z.record(z.string(), z.unknown()).optional(),
    children: childrenSchema,
  })
  .loose();

const numberedListItemSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("numberedListItem"),
    content: z.array(inlineContentSchema).max(CONTENT_LIMITS.inlineMax),
    props: z.record(z.string(), z.unknown()).optional(),
    children: childrenSchema,
  })
  .loose();

const codeBlockSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("codeBlock"),
    props: z
      .object({
        language: languageIdSchema,
        filename: z.string().min(1).max(CONTENT_LIMITS.filenameMaxLength).optional(),
        runnable: z.boolean().optional(),
        snippetId: z
          .string()
          .min(1)
          .max(CONTENT_LIMITS.optionIdMaxLength)
          .regex(/^[a-z0-9][a-z0-9-]*$/)
          .optional(),
      })
      .loose()
      .superRefine((props, ctx) => {
        if (props.runnable === true && !props.snippetId) {
          ctx.addIssue({
            code: "custom",
            message: "Un extrait runnable doit référencer un snippetId.",
            path: ["snippetId"],
          });
        }

        if (props.snippetId && props.runnable !== true) {
          ctx.addIssue({
            code: "custom",
            message: "Un snippetId n'est valide que pour un extrait runnable.",
            path: ["runnable"],
          });
        }
      }),
    content: z.array(inlineContentSchema).min(1).max(CONTENT_LIMITS.inlineMax),
    children: childrenSchema,
  })
  .loose();

const quoteSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("quote"),
    content: z.array(inlineContentSchema).min(1).max(CONTENT_LIMITS.inlineMax),
    props: z.record(z.string(), z.unknown()).optional(),
    children: childrenSchema,
  })
  .loose();

const calloutSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("callout"),
    props: z
      .object({
        variant: z.enum(["info", "warning", "success", "danger"]),
      })
      .loose(),
    content: z.array(inlineContentSchema).max(CONTENT_LIMITS.inlineMax),
    children: childrenSchema,
  })
  .loose();

const imageSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("image"),
    props: z
      .object({
        mediaId: z.uuid(),
        alt: z.string().min(1).max(CONTENT_LIMITS.imageAltMaxLength),
        caption: z.string().max(CONTENT_LIMITS.imageCaptionMaxLength).optional(),
      })
      .loose(),
  })
  .loose();

const dividerSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("divider"),
    props: z.record(z.string(), z.unknown()).optional(),
    children: childrenSchema,
  })
  .loose();

const exerciseRefSchema = z
  .object({
    id: blockIdSchema,
    type: z.literal("exerciseRef"),
    props: z
      .object({
        exerciseKey: contentKeySchema.optional(),
        exerciseVersionId: z.uuid().optional(),
        required: z.boolean(),
        showHints: z.boolean(),
        attribution: attributionSchema.optional(),
      })
      .loose()
      .superRefine((props, ctx) => {
        const hasKey = Boolean(props.exerciseKey);
        const hasVersion = Boolean(props.exerciseVersionId);

        if (hasKey === hasVersion) {
          ctx.addIssue({
            code: "custom",
            message:
              "Une référence d'exercice doit contenir soit exerciseKey (source), soit exerciseVersionId (snapshot), jamais les deux.",
            path: ["exerciseKey"],
          });
        }
      }),
  })
  .loose();

export const blockSchema: z.ZodType<LessonBlock> = z.discriminatedUnion("type", [
  paragraphSchema,
  headingSchema,
  bulletListItemSchema,
  numberedListItemSchema,
  codeBlockSchema,
  quoteSchema,
  calloutSchema,
  imageSchema,
  dividerSchema,
  exerciseRefSchema,
]) as z.ZodType<LessonBlock>;

export const lessonBlocksSchema = z
  .array(blockSchema)
  .min(1)
  .max(CONTENT_LIMITS.blocksPerLessonMax);

/**
 * Extrait le texte brut d'un contenu inline. Utile pour la recherche,
 * l'accessibilité et les résumés, sans jamais produire de HTML.
 */
export function inlineContentToText(content: readonly InlineContent[]): string {
  return content
    .map((item) => {
      if (item.type === "text") {
        return item.text;
      }

      return inlineContentToText(item.content);
    })
    .join("");
}

/**
 * Extrait le code d'un bloc codeBlock à partir de son contenu inline.
 */
export function codeBlockToText(block: CodeBlock): string {
  return inlineContentToText(block.content);
}

/**
 * Vérifie la taille sérialisée d'une liste de blocs.
 */
export function blocksByteSize(blocks: readonly LessonBlock[]): number {
  return new TextEncoder().encode(JSON.stringify(blocks)).length;
}
