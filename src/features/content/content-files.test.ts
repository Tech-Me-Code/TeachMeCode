import { describe, expect, it } from "vitest";
import { collectExerciseKeys } from "@/domain/content/snapshot";
import { loadContent } from "./content-files";

describe("demo Java content", () => {
  it("loads two modules, eight lessons and twenty exercises covering all types", async () => {
    const content = await loadContent();

    expect(content.course.modules).toHaveLength(2);
    expect(content.course.modules.reduce((total, module) => total + module.lessons.length, 0)).toBe(
      8,
    );
    expect(content.exercises).toHaveLength(20);

    const types = new Set(content.exercises.map((exercise) => exercise.type));
    expect([...types].sort()).toEqual(["debug", "fill", "parsons", "predict", "quiz"]);

    const counts = content.exercises.reduce<Record<string, number>>((accumulator, exercise) => {
      accumulator[exercise.type] = (accumulator[exercise.type] ?? 0) + 1;
      return accumulator;
    }, {});

    expect(counts).toEqual({
      quiz: 5,
      predict: 4,
      parsons: 4,
      fill: 4,
      debug: 3,
    });
  });

  it("references every seeded exercise from a lesson", async () => {
    const content = await loadContent();
    const referenced = collectExerciseKeys(content.course);
    const exerciseKeys = content.exercises.map((exercise) => exercise.key);

    expect(referenced).toHaveLength(20);
    expect(new Set(referenced)).toEqual(new Set(exerciseKeys));
  });

  it("keeps the course in French and free of object-oriented content", async () => {
    const content = await loadContent();
    const serialized = JSON.stringify(content.course).toLowerCase();

    expect(serialized).not.toContain("extends ");
    expect(serialized).not.toContain("implements ");
    expect(serialized).not.toContain("new ");
    expect(serialized).not.toContain("arraylist");
    expect(serialized).not.toContain("hashmap");
    expect(content.course.title).toContain("Java");
  });
});
