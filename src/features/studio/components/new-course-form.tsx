"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { createCourseAction, type MetadataFormState } from "../actions";
import { emptyMetadataValues } from "../metadata-values";
import { MetadataFields } from "./metadata-fields";

const initialState: MetadataFormState = { status: "idle" };

export function NewCourseForm() {
  const t = useTranslations("studio");
  const [values, setValues] = useState(emptyMetadataValues);
  const [state, formAction, pending] = useActionState(createCourseAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state.status === "error" ? (
        <Alert variant="destructive" role="alert">
          <AlertTitle>{t("form.error")}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <MetadataFields values={values} onChange={setValues} fieldErrors={state.fieldErrors} />

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {pending ? t("new.creating") : t("new.submit")}
        </Button>
        <Button asChild variant="ghost">
          <Link href="/studio">{t("new.cancel")}</Link>
        </Button>
      </div>
    </form>
  );
}
