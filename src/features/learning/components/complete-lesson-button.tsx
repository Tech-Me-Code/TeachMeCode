"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { completeLessonAction } from "../actions";

export function CompleteLessonButton({
  courseVersionId,
  lessonId,
  nextLessonHref,
}: {
  courseVersionId: string;
  lessonId: string;
  nextLessonHref?: string;
}) {
  const t = useTranslations("course");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function complete() {
    setError(null);

    startTransition(async () => {
      const result = await completeLessonAction({ courseVersionId, lessonId });

      if (!result.ok) {
        setError(result.message);
        return;
      }

      router.push(nextLessonHref ?? window.location.pathname);
      router.refresh();
    });
  }

  return (
    <div className="mt-8 flex flex-col gap-3">
      {error ? (
        <Alert variant="destructive" role="alert">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button type="button" onClick={complete} disabled={pending} aria-busy={pending}>
        {pending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <CheckCircle2 aria-hidden="true" />
        )}
        {pending ? t("completing") : t("completeLesson")}
      </Button>
    </div>
  );
}
