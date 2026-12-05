"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { LessonBlock } from "@/domain/content/blocks";

const BlockNoteEditorInner = dynamic(() => import("./blocknote-editor-inner"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});

export function BlockNoteEditor({
  initialBlocks,
  onChange,
}: {
  initialBlocks: readonly LessonBlock[];
  onChange: (blocks: LessonBlock[]) => void;
}) {
  return <BlockNoteEditorInner initialBlocks={initialBlocks} onChange={onChange} />;
}
