"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COURSE_CATEGORIES, COURSE_LEVELS } from "@/domain/content/common";
import { slugify } from "../slug";

export type MetadataDefaults = {
  title?: string;
  slug?: string;
  description?: string;
  level?: string;
  categoryIds?: string[];
  objectives?: string[];
  prerequisites?: string[];
  estimatedMinutes?: number;
};

const textareaClassName =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 min-h-24 w-full rounded-md border px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px]";

const selectClassName =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/50 h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px]";

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages || messages.length === 0) {
    return null;
  }

  return (
    <p className="text-destructive text-xs" role="alert">
      {messages.join(" ")}
    </p>
  );
}

export function MetadataFields({
  defaults,
  fieldErrors,
  slugReadOnly = false,
}: {
  defaults: MetadataDefaults;
  fieldErrors?: Record<string, string[]>;
  slugReadOnly?: boolean;
}) {
  const t = useTranslations("studio.form");
  const catalog = useTranslations("catalog");
  const [title, setTitle] = useState(defaults.title ?? "");
  const [slug, setSlug] = useState(defaults.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(defaults.slug));

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor="course-title">{t("title")}</Label>
        <Input
          id="course-title"
          name="title"
          value={title}
          onChange={(event) => {
            const value = event.target.value;
            setTitle(value);
            if (!slugTouched) {
              setSlug(slugify(value));
            }
          }}
          required
          maxLength={160}
          aria-invalid={Boolean(fieldErrors?.title)}
        />
        <FieldError messages={fieldErrors?.title} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="course-slug">{t("slug")}</Label>
        <Input
          id="course-slug"
          name="slug"
          value={slug}
          onChange={(event) => {
            setSlugTouched(true);
            setSlug(event.target.value);
          }}
          required
          readOnly={slugReadOnly}
          maxLength={80}
          pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
          aria-invalid={Boolean(fieldErrors?.slug)}
          aria-describedby="course-slug-hint"
        />
        <p id="course-slug-hint" className="text-muted-foreground text-xs">
          {t("slugHint")}
        </p>
        <FieldError messages={fieldErrors?.slug} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="course-description">{t("description")}</Label>
        <textarea
          id="course-description"
          name="description"
          defaultValue={defaults.description ?? ""}
          required
          maxLength={4000}
          rows={4}
          className={textareaClassName}
          aria-invalid={Boolean(fieldErrors?.description)}
        />
        <FieldError messages={fieldErrors?.description} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="course-level">{t("level")}</Label>
        <select
          id="course-level"
          name="level"
          defaultValue={defaults.level ?? "debutant"}
          className={selectClassName}
        >
          {COURSE_LEVELS.map((level) => (
            <option key={level} value={level}>
              {catalog(`levels.${level}`)}
            </option>
          ))}
        </select>
        <FieldError messages={fieldErrors?.level} />
      </div>

      <fieldset className="grid gap-2">
        <legend className="text-sm font-medium">{t("categories")}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {COURSE_CATEGORIES.map((category) => (
            <label key={category} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="categoryIds"
                value={category}
                defaultChecked={defaults.categoryIds?.includes(category)}
                className="size-4"
              />
              {catalog(`categories.${category}`)}
            </label>
          ))}
        </div>
        <FieldError messages={fieldErrors?.categoryIds} />
      </fieldset>

      <div className="grid gap-2">
        <Label htmlFor="course-objectives">{t("objectives")}</Label>
        <textarea
          id="course-objectives"
          name="objectives"
          defaultValue={defaults.objectives?.join("\n") ?? ""}
          required
          rows={5}
          className={textareaClassName}
          aria-describedby="course-objectives-hint"
          aria-invalid={Boolean(fieldErrors?.objectives)}
        />
        <p id="course-objectives-hint" className="text-muted-foreground text-xs">
          {t("objectivesHint")}
        </p>
        <FieldError messages={fieldErrors?.objectives} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="course-prerequisites">{t("prerequisites")}</Label>
        <textarea
          id="course-prerequisites"
          name="prerequisites"
          defaultValue={defaults.prerequisites?.join("\n") ?? ""}
          rows={3}
          className={textareaClassName}
          aria-describedby="course-prerequisites-hint"
        />
        <p id="course-prerequisites-hint" className="text-muted-foreground text-xs">
          {t("prerequisitesHint")}
        </p>
        <FieldError messages={fieldErrors?.prerequisites} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="course-minutes">{t("estimatedMinutes")}</Label>
        <Input
          id="course-minutes"
          name="estimatedMinutes"
          type="number"
          min={5}
          max={6000}
          defaultValue={defaults.estimatedMinutes ?? 60}
          required
          aria-invalid={Boolean(fieldErrors?.estimatedMinutes)}
        />
        <FieldError messages={fieldErrors?.estimatedMinutes} />
      </div>
    </div>
  );
}
