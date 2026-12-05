import Image from "next/image";
import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  codeBlockToText,
  isSafeHref,
  type InlineContent,
  type LessonBlock,
} from "@/domain/content/blocks";
import type { LessonExerciseState } from "@/features/learning/attempts";
import { ExerciseLoginGate } from "@/features/learning/components/exercise-login-gate";
import {
  ExercisePlayer,
  type ExercisePlayerContext,
} from "@/features/learning/components/exercise-player";
import type { PlayerExercise } from "@/features/learning/queries";
import { JavaCodeBlock } from "./java-code-block";

type LessonLabels = {
  verified: string;
  code: string;
  exercisePreview: string;
  exercisePreviewUnavailable: string;
  exercisePreviewNote: string;
  callout: {
    info: string;
    warning: string;
    success: string;
    danger: string;
  };
};

export type LessonExerciseSlot = {
  exercise: PlayerExercise;
  state: LessonExerciseState;
};

type ExerciseLabels = {
  loginTitle: string;
  loginDescription: string;
  loginCta: string;
};

type RenderContext = {
  labels: LessonLabels;
  exerciseLabels: ExerciseLabels;
  exerciseSlots?: ReadonlyMap<string, LessonExerciseSlot>;
  exercisePreviewTitles?: ReadonlyMap<string, string>;
  playerContext?: ExercisePlayerContext;
  isAuthenticated: boolean;
  loginRedirect: string;
};

const CALLOUT_ICONS = {
  info: Info,
  warning: TriangleAlert,
  success: CircleCheck,
  danger: CircleAlert,
} as const;

const CALLOUT_CLASSES = {
  info: "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-50",
  warning:
    "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-50",
  success:
    "border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-50",
  danger:
    "border-red-300 bg-red-50 text-red-950 dark:border-red-800 dark:bg-red-950/40 dark:text-red-50",
} as const;

function renderInline(content: readonly InlineContent[], keyPrefix: string): ReactNode {
  return content.map((item, index) => {
    const key = `${keyPrefix}-${index}`;

    if (item.type === "text") {
      let node: ReactNode = item.text;

      if (item.styles?.code) {
        node = <code className="bg-muted rounded px-1 py-0.5 font-mono text-[0.9em]">{node}</code>;
      }
      if (item.styles?.bold) {
        node = <strong>{node}</strong>;
      }
      if (item.styles?.italic) {
        node = <em>{node}</em>;
      }
      if (item.styles?.underline) {
        node = <u>{node}</u>;
      }
      if (item.styles?.strike) {
        node = <s>{node}</s>;
      }

      return <span key={key}>{node}</span>;
    }

    if (!isSafeHref(item.href)) {
      return <span key={key}>{renderInline(item.content, key)}</span>;
    }

    const external = item.href.startsWith("http");

    return (
      <a
        key={key}
        href={item.href}
        className="text-primary underline underline-offset-4"
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {renderInline(item.content, key)}
      </a>
    );
  });
}

function renderChildren(
  blocks: readonly LessonBlock[],
  context: RenderContext,
  keyPrefix: string,
): ReactNode {
  return (
    <div className="mt-2 space-y-2">
      {blocks.map((block, index) => renderBlock(block, context, `${keyPrefix}-child-${index}`))}
    </div>
  );
}

function renderBlock(block: LessonBlock, context: RenderContext, keyPrefix: string): ReactNode {
  const { labels } = context;

  switch (block.type) {
    case "paragraph":
      return (
        <div key={block.id}>
          {block.content.length > 0 ? (
            <p className="leading-relaxed">{renderInline(block.content, keyPrefix)}</p>
          ) : null}
          {block.children ? renderChildren(block.children, context, keyPrefix) : null}
        </div>
      );

    case "heading": {
      const Tag = block.props.level === 3 ? "h3" : "h2";
      return (
        <Tag
          key={block.id}
          className={
            block.props.level === 3
              ? "mt-6 text-xl font-semibold tracking-tight"
              : "mt-8 text-2xl font-semibold tracking-tight"
          }
        >
          {renderInline(block.content, keyPrefix)}
        </Tag>
      );
    }

    case "codeBlock":
      return (
        <JavaCodeBlock
          key={block.id}
          code={codeBlockToText(block)}
          filename={block.props.filename}
          runnable={block.props.runnable}
          verifiedLabel={labels.verified}
          codeLabel={labels.code}
        />
      );

    case "quote":
      return (
        <blockquote
          key={block.id}
          className="border-primary/40 text-muted-foreground my-4 border-l-4 pl-4 italic"
        >
          {renderInline(block.content, keyPrefix)}
          {block.children ? renderChildren(block.children, context, keyPrefix) : null}
        </blockquote>
      );

    case "callout": {
      const Icon = CALLOUT_ICONS[block.props.variant];
      const label = labels.callout[block.props.variant];

      return (
        <aside
          key={block.id}
          aria-label={label}
          className={`my-4 rounded-lg border p-4 ${CALLOUT_CLASSES[block.props.variant]}`}
        >
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </p>
          <div className="mt-2 text-sm leading-relaxed">
            {renderInline(block.content, keyPrefix)}
            {block.children ? renderChildren(block.children, context, keyPrefix) : null}
          </div>
        </aside>
      );
    }

    case "image":
      return (
        <figure key={block.id} className="my-6">
          <div className="bg-muted relative aspect-video overflow-hidden rounded-lg border">
            <Image
              src={`/api/media/${block.props.mediaId}`}
              alt={block.props.alt}
              fill
              sizes="(min-width: 1024px) 720px, 100vw"
              className="object-contain"
              unoptimized
            />
          </div>
          {block.props.caption ? (
            <figcaption className="text-muted-foreground mt-2 text-center text-xs">
              {block.props.caption}
            </figcaption>
          ) : null}
        </figure>
      );

    case "divider":
      return <hr key={block.id} className="border-border/70 my-8" />;

    case "exerciseRef": {
      const exerciseVersionId = block.props.exerciseVersionId;

      if (!exerciseVersionId) {
        return null;
      }

      if (context.exercisePreviewTitles) {
        const title =
          context.exercisePreviewTitles.get(exerciseVersionId) ??
          context.labels.exercisePreviewUnavailable;

        return (
          <aside
            key={block.id}
            aria-label={context.labels.exercisePreview}
            className="border-border/70 bg-muted/20 my-4 rounded-lg border p-4"
          >
            <p className="text-sm font-semibold">
              {context.labels.exercisePreview} · {title}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {context.labels.exercisePreviewNote}
            </p>
          </aside>
        );
      }

      if (!context.isAuthenticated) {
        return (
          <ExerciseLoginGate
            key={block.id}
            redirectTo={context.loginRedirect}
            title={context.exerciseLabels.loginTitle}
            description={context.exerciseLabels.loginDescription}
            cta={context.exerciseLabels.loginCta}
          />
        );
      }

      const slot = context.exerciseSlots?.get(exerciseVersionId);

      if (!slot || !context.playerContext) {
        return null;
      }

      return (
        <ExercisePlayer
          key={block.id}
          exercise={slot.exercise}
          initialState={slot.state}
          context={context.playerContext}
          showHints={block.props.showHints}
        />
      );
    }

    default:
      return null;
  }
}

type ListItemBlock = Extract<LessonBlock, { type: "bulletListItem" | "numberedListItem" }>;

function isListBlock(block: LessonBlock): block is ListItemBlock {
  return block.type === "bulletListItem" || block.type === "numberedListItem";
}

function renderBlockList(blocks: readonly LessonBlock[], context: RenderContext): ReactNode[] {
  const nodes: ReactNode[] = [];
  let index = 0;

  while (index < blocks.length) {
    const block = blocks[index]!;

    if (block.type === "bulletListItem" || block.type === "numberedListItem") {
      const listType = block.type;
      const items: ListItemBlock[] = [];

      while (index < blocks.length) {
        const candidate = blocks[index]!;
        if (!isListBlock(candidate) || candidate.type !== listType) {
          break;
        }
        items.push(candidate);
        index += 1;
      }

      const List = listType === "bulletListItem" ? "ul" : "ol";

      nodes.push(
        <List
          key={`${listType}-${items[0]!.id}`}
          className={
            listType === "bulletListItem"
              ? "my-4 list-disc space-y-2 pl-6"
              : "my-4 list-decimal space-y-2 pl-6"
          }
        >
          {items.map((item, itemIndex) => (
            <li key={item.id}>
              {renderInline(item.content, `${listType}-${itemIndex}`)}
              {item.children
                ? renderChildren(item.children, context, `${listType}-${itemIndex}`)
                : null}
            </li>
          ))}
        </List>,
      );
      continue;
    }

    nodes.push(renderBlock(block, context, `block-${index}`));
    index += 1;
  }

  return nodes;
}

export async function LessonBlocks({
  blocks,
  exerciseSlots,
  exercisePreviewTitles,
  playerContext,
  isAuthenticated = false,
  loginRedirect = "/connexion",
}: {
  blocks: readonly LessonBlock[];
  exerciseSlots?: ReadonlyMap<string, LessonExerciseSlot>;
  exercisePreviewTitles?: ReadonlyMap<string, string>;
  playerContext?: ExercisePlayerContext;
  isAuthenticated?: boolean;
  loginRedirect?: string;
}) {
  const t = await getTranslations("lesson");
  const exerciseT = await getTranslations("exercise");

  const context: RenderContext = {
    labels: {
      verified: t("verified"),
      code: t("code"),
      exercisePreview: t("exercisePreview"),
      exercisePreviewUnavailable: t("exercisePreviewUnavailable"),
      exercisePreviewNote: t("exercisePreviewNote"),
      callout: {
        info: t("callout.info"),
        warning: t("callout.warning"),
        success: t("callout.success"),
        danger: t("callout.danger"),
      },
    },
    exerciseLabels: {
      loginTitle: exerciseT("loginTitle"),
      loginDescription: exerciseT("loginDescription"),
      loginCta: exerciseT("loginCta"),
    },
    exerciseSlots,
    exercisePreviewTitles,
    playerContext,
    isAuthenticated,
    loginRedirect,
  };

  return <div className="flex flex-col gap-2">{renderBlockList(blocks, context)}</div>;
}
