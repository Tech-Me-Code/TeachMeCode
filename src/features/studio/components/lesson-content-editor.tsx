"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { LessonBlock } from "@/domain/content/blocks";
import type { LessonDraft } from "@/domain/content/course";
import { isEditorBlock } from "../lesson-blocks";
import { BlockNoteEditor } from "./blocknote-editor";

export function LessonContentEditor({
  lesson,
  onChange,
}: {
  lesson: LessonDraft;
  onChange: (blocks: LessonBlock[]) => void;
}) {
  const t = useTranslations("studio.editor");
  const editableBlocks = lesson.blocks.filter(isEditorBlock);
  const preservedBlocks = lesson.blocks.filter((block) => !isEditorBlock(block));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("contentTitle")}</CardTitle>
        <CardDescription>{t("contentDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <BlockNoteEditor
          key={lesson.id}
          initialBlocks={editableBlocks}
          onChange={(blocks) => onChange([...blocks, ...preservedBlocks])}
        />
        {preservedBlocks.length > 0 ? (
          <p className="text-muted-foreground text-xs">{t("preservedContent")}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
