"use client";

import { useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { CourseDraft } from "@/domain/content/course";
import { saveMetadataAction, type MetadataFormState } from "../actions";
import { MetadataFields } from "./metadata-fields";

const initialState: MetadataFormState = { status: "idle" };

export function EditMetadataForm({
  courseId,
  revision,
  document,
  slugReadOnly,
}: {
  courseId: string;
  revision: number;
  document: CourseDraft;
  slugReadOnly: boolean;
}) {
  const t = useTranslations("studio");
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveMetadataAction, initialState);

  useEffect(() => {
    if (state.status === "success") {
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="revision" value={revision} />

      {state.status === "error" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{t("form.error")}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      {state.status === "success" ? (
        <Alert role="status">
          <AlertDescription>{state.message ?? t("form.saved")}</AlertDescription>
        </Alert>
      ) : null}

      <MetadataFields
        fieldErrors={state.fieldErrors}
        slugReadOnly={slugReadOnly}
        defaults={{
          title: document.title,
          slug: document.slug,
          description: document.description,
          level: document.level,
          categoryIds: document.categoryIds,
          objectives: document.objectives,
          prerequisites: document.prerequisites,
          estimatedMinutes: document.estimatedMinutes,
        }}
      />

      <div>
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {pending ? t("form.saving") : t("form.save")}
        </Button>
      </div>
    </form>
  );
}
