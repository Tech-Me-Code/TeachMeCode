import { describe, expect, it } from "vitest";
import { courseDraftSchema } from "@/domain/content/course";
import {
  buildStarterCourse,
  canPublishCourse,
  courseMetadataSchema,
  type CourseMetadata,
} from "./metadata";

const metadata: CourseMetadata = {
  title: "Découvrir Java",
  slug: "decouvrir-java",
  description: "Un cours de démonstration.",
  level: "debutant",
  categoryIds: ["bases"],
  objectives: ["Lire un programme Java."],
  prerequisites: [],
  estimatedMinutes: 60,
};

describe("course metadata", () => {
  it("validates a complete metadata form", () => {
    expect(courseMetadataSchema.safeParse(metadata).success).toBe(true);
  });

  it("rejects invalid slugs and empty objectives", () => {
    expect(courseMetadataSchema.safeParse({ ...metadata, slug: "Découvrir Java" }).success).toBe(
      false,
    );
    expect(courseMetadataSchema.safeParse({ ...metadata, objectives: [] }).success).toBe(false);
  });

  it("builds a valid starter document", () => {
    const document = buildStarterCourse(metadata, "Tech-Me-Code");

    expect(courseDraftSchema.safeParse(document).success).toBe(true);
    expect(document.modules).toHaveLength(1);
    expect(document.modules[0]?.lessons).toHaveLength(1);
    expect(document.technologyIds).toEqual(["java"]);
  });

  it("authorizes admins, moderators and verified creators only", () => {
    expect(canPublishCourse({ role: "admin" })).toBe(true);
    expect(canPublishCourse({ role: "moderator" })).toBe(true);
    expect(canPublishCourse({ role: "user", creatorVerifiedAt: new Date() })).toBe(true);
    expect(canPublishCourse({ role: "user", creatorVerifiedAt: null })).toBe(false);
  });
});
