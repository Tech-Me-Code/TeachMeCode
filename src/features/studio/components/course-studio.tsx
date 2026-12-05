"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CourseDraft } from "@/domain/content/course";
import { saveDraftDocumentAction, publishCourseAction } from "../actions";
import { applyMetadataValues, metadataValuesFromDocument } from "../metadata-values";
import {
  addExerciseReference,
  addLesson,
  addModule,
  exerciseRefBlocks,
  moveLesson,
  moveModule,
  removeExerciseReference,
  removeLesson,
  removeModule,
  updateLessonBlocks,
  updateLessonTitle,
  updateModuleTitle,
} from "../program";
import type { StudioExercise } from "../queries";
import { LessonContentEditor } from "./lesson-content-editor";
import { MetadataFields } from "./metadata-fields";

function ExercisePicker({
  exercises,
  onAdd,
}: {
  exercises: StudioExercise[];
  onAdd: (exercise: StudioExercise) => void;
}) {
  const t = useTranslations("studio.program");
  const [selected, setSelected] = useState("");

  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="grid min-w-56 flex-1 gap-1">
        <select
          aria-label={t("selectExercise")}
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
          className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
        >
          <option value="">{t("selectExercise")}</option>
          {exercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.title} · {exercise.difficulty}/5 · {exercise.xp} XP
            </option>
          ))}
        </select>
      </div>
      <Button
        type="button"
        variant="outline"
        disabled={!selected}
        onClick={() => {
          const exercise = exercises.find((item) => item.id === selected);
          if (exercise) {
            onAdd(exercise);
            setSelected("");
          }
        }}
      >
        <Plus aria-hidden="true" />
        {t("addExercise")}
      </Button>
    </div>
  );
}

export function CourseStudio({
  courseId,
  initialRevision,
  initialDocument,
  exercises,
  slugReadOnly,
  canPublish,
  publishedVersion,
}: {
  courseId: string;
  initialRevision: number;
  initialDocument: CourseDraft;
  exercises: StudioExercise[];
  slugReadOnly: boolean;
  canPublish: boolean;
  publishedVersion: number | null;
}) {
  const t = useTranslations("studio");
  const program = useTranslations("studio.program");
  const exerciseT = useTranslations("exercise");
  const router = useRouter();
  const [document, setDocument] = useState<CourseDraft>(initialDocument);
  const [revision, setRevision] = useState(initialRevision);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [issues, setIssues] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const [publishing, setPublishing] = useState(false);
  const firstModule = initialDocument.modules[0];
  const [selection, setSelection] = useState<{ moduleId: string; lessonId: string } | null>(
    firstModule?.lessons[0]
      ? { moduleId: firstModule.id, lessonId: firstModule.lessons[0].id }
      : null,
  );

  const selectedLesson = selection
    ? document.modules
        .find((courseModule) => courseModule.id === selection.moduleId)
        ?.lessons.find((lesson) => lesson.id === selection.lessonId)
    : undefined;

  function update(next: CourseDraft) {
    setDocument(next);
    setDirty(true);
    setStatus("idle");
    setMessage(null);
    setIssues([]);
  }

  function save() {
    startTransition(async () => {
      setStatus("saving");
      const result = await saveDraftDocumentAction({
        courseId,
        expectedRevision: revision,
        document,
      });

      if (!result.ok) {
        setStatus("error");
        setMessage(result.message);
        setIssues("issues" in result && result.issues ? result.issues : []);
        return;
      }

      setRevision(result.revision);
      setDirty(false);
      setStatus("saved");
      setMessage(program("saved"));
      router.refresh();
    });
  }

  function publish() {
    if (dirty) {
      setStatus("error");
      setMessage(t("publish.savedFirst"));
      return;
    }

    startTransition(async () => {
      setPublishing(true);
      setStatus("idle");
      setMessage(null);
      setIssues([]);

      const result = await publishCourseAction({
        courseId,
        expectedRevision: revision,
      });

      setPublishing(false);

      if (!result.ok) {
        if (result.error === "no_changes") {
          setStatus("saved");
          setMessage(t("publish.noChanges"));
          return;
        }

        setStatus("error");
        setMessage(result.message);
        setIssues("issues" in result && result.issues ? result.issues : []);
        return;
      }

      setRevision(result.revision);
      setDirty(false);
      setStatus("saved");
      setMessage(t("publish.published", { version: result.version }));
      router.refresh();
    });
  }

  const values = metadataValuesFromDocument(document);
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));

  return (
    <div className="flex flex-col gap-6">
      <div className="border-border/70 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {dirty
            ? program("dirty")
            : status === "saved"
              ? (message ?? program("saved"))
              : pending
                ? publishing
                  ? t("publish.publishing")
                  : program("saving")
                : null}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={save} disabled={pending || !dirty}>
            {pending && !publishing ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : null}
            {pending && !publishing ? program("saving") : program("save")}
          </Button>
          {canPublish ? (
            <Button
              type="button"
              onClick={publish}
              disabled={pending}
              title={dirty ? t("publish.savedFirst") : undefined}
            >
              {publishing ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
              {publishing
                ? t("publish.publishing")
                : publishedVersion
                  ? t("publish.newVersion")
                  : t("publish.label")}
            </Button>
          ) : null}
        </div>
      </div>

      {status === "error" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{program("error")}</AlertTitle>
          <AlertDescription>
            <p>{message}</p>
            {issues.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                {issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle>{t("editor.metadataTitle")}</CardTitle>
            <CardDescription>{t("form.slugHint")}</CardDescription>
          </CardHeader>
          <CardContent>
            <MetadataFields
              values={values}
              onChange={(next) => update(applyMetadataValues(document, next))}
              slugReadOnly={slugReadOnly}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{program("title")}</CardTitle>
            <CardDescription>{program("description")}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => update(addModule(document, program("newModuleTitle")))}
            >
              <Plus aria-hidden="true" />
              {program("addModule")}
            </Button>

            <ol className="flex flex-col gap-4">
              {document.modules.map((courseModule, moduleIndex) => (
                <li key={courseModule.id} className="border-border/70 rounded-lg border p-4">
                  <div className="flex flex-wrap items-end gap-2">
                    <div className="grid min-w-48 flex-1 gap-1">
                      <Label htmlFor={`module-title-${courseModule.id}`} className="text-xs">
                        {program("moduleTitle")}
                      </Label>
                      <Input
                        id={`module-title-${courseModule.id}`}
                        value={courseModule.title}
                        onChange={(event) =>
                          update(updateModuleTitle(document, courseModule.id, event.target.value))
                        }
                        maxLength={160}
                      />
                    </div>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`${program("moveUp")} · ${courseModule.title}`}
                        disabled={moduleIndex === 0}
                        onClick={() => update(moveModule(document, courseModule.id, -1))}
                      >
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`${program("moveDown")} · ${courseModule.title}`}
                        disabled={moduleIndex === document.modules.length - 1}
                        onClick={() => update(moveModule(document, courseModule.id, 1))}
                      >
                        <ArrowDown aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={program("deleteModule", { title: courseModule.title })}
                        disabled={document.modules.length <= 1}
                        onClick={() => {
                          if (window.confirm(program("confirmModule"))) {
                            update(removeModule(document, courseModule.id));
                          }
                        }}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  <ol className="mt-4 flex flex-col gap-3">
                    {courseModule.lessons.map((lesson, lessonIndex) => (
                      <li key={lesson.id} className="bg-muted/20 rounded-lg border p-3">
                        <div className="flex flex-wrap items-end gap-2">
                          <div className="grid min-w-48 flex-1 gap-1">
                            <Label htmlFor={`lesson-title-${lesson.id}`} className="text-xs">
                              {program("lessonTitle")}
                            </Label>
                            <Input
                              id={`lesson-title-${lesson.id}`}
                              value={lesson.title}
                              onChange={(event) =>
                                update(
                                  updateLessonTitle(
                                    document,
                                    courseModule.id,
                                    lesson.id,
                                    event.target.value,
                                  ),
                                )
                              }
                              maxLength={160}
                            />
                          </div>
                          <div className="flex gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`${program("moveUp")} · ${lesson.title}`}
                              disabled={lessonIndex === 0}
                              onClick={() =>
                                update(moveLesson(document, courseModule.id, lesson.id, -1))
                              }
                            >
                              <ArrowUp aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={`${program("moveDown")} · ${lesson.title}`}
                              disabled={lessonIndex === courseModule.lessons.length - 1}
                              onClick={() =>
                                update(moveLesson(document, courseModule.id, lesson.id, 1))
                              }
                            >
                              <ArrowDown aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              aria-label={program("deleteLesson", { title: lesson.title })}
                              disabled={courseModule.lessons.length <= 1}
                              onClick={() => {
                                if (window.confirm(program("confirmLesson"))) {
                                  update(removeLesson(document, courseModule.id, lesson.id));
                                }
                              }}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            type="button"
                            variant={selection?.lessonId === lesson.id ? "default" : "outline"}
                            size="sm"
                            onClick={() =>
                              setSelection({ moduleId: courseModule.id, lessonId: lesson.id })
                            }
                          >
                            {program("editContent")}
                          </Button>
                        </div>

                        <div className="mt-3 flex flex-col gap-2">
                          <p className="text-xs font-semibold">{program("exercises")}</p>
                          {exerciseRefBlocks(lesson).map((block) => {
                            const exercise = block.props.exerciseVersionId
                              ? exerciseById.get(block.props.exerciseVersionId)
                              : undefined;

                            return (
                              <div
                                key={block.id}
                                className="flex flex-wrap items-center justify-between gap-2 rounded border px-2 py-1.5 text-xs"
                              >
                                <span>
                                  {exercise?.title ?? block.props.exerciseVersionId ?? "—"}
                                </span>
                                <div className="flex items-center gap-2">
                                  {exercise ? (
                                    <Badge variant="outline">
                                      {exerciseT(`types.${exercise.type}`)}
                                    </Badge>
                                  ) : null}
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={program("removeExercise", {
                                      title: exercise?.title ?? block.props.exerciseVersionId ?? "",
                                    })}
                                    onClick={() =>
                                      update(
                                        removeExerciseReference(
                                          document,
                                          courseModule.id,
                                          lesson.id,
                                          block.id,
                                        ),
                                      )
                                    }
                                  >
                                    <Trash2 aria-hidden="true" />
                                  </Button>
                                </div>
                              </div>
                            );
                          })}

                          {exercises.length > 0 ? (
                            <ExercisePicker
                              exercises={exercises}
                              onAdd={(exercise) =>
                                update(
                                  addExerciseReference(document, courseModule.id, lesson.id, {
                                    id: exercise.id,
                                    authorName: exercise.authorName,
                                  }),
                                )
                              }
                            />
                          ) : (
                            <p className="text-muted-foreground text-xs">
                              {program("noExercises")}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="mt-3"
                    onClick={() =>
                      update(addLesson(document, courseModule.id, program("newLessonTitle")))
                    }
                  >
                    <Plus aria-hidden="true" />
                    {program("addLesson")}
                  </Button>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      </div>

      {selection && selectedLesson ? (
        <LessonContentEditor
          lesson={selectedLesson}
          onChange={(blocks) =>
            update(updateLessonBlocks(document, selection.moduleId, selection.lessonId, blocks))
          }
        />
      ) : null}
    </div>
  );
}
