import type { ExerciseRefBlock } from "@/domain/content/blocks";
import type { CourseDraft, LessonDraft, ModuleDraft } from "@/domain/content/course";

export type ExerciseReferenceInput = {
  id: string;
  authorName: string;
};

function withModules(document: CourseDraft, modules: ModuleDraft[]): CourseDraft {
  return { ...document, modules };
}

function findModule(document: CourseDraft, moduleId: string): ModuleDraft | undefined {
  return document.modules.find((courseModule) => courseModule.id === moduleId);
}

function withLesson(
  courseModule: ModuleDraft,
  lessonId: string,
  update: (lesson: LessonDraft) => LessonDraft,
): ModuleDraft {
  return {
    ...courseModule,
    lessons: courseModule.lessons.map((lesson) =>
      lesson.id === lessonId ? update(lesson) : lesson,
    ),
  };
}

export function addModule(document: CourseDraft, title: string): CourseDraft {
  return withModules(document, [
    ...document.modules,
    {
      id: `module-${crypto.randomUUID()}`,
      title,
      lessons: [
        {
          id: `lecon-${crypto.randomUUID()}`,
          title: "Nouvelle leçon",
          objectives: [],
          blocks: [
            {
              id: `bloc-${crypto.randomUUID()}`,
              type: "paragraph",
              content: [{ type: "text", text: "Commence à écrire cette leçon." }],
            },
          ],
        },
      ],
    },
  ]);
}

export function removeModule(document: CourseDraft, moduleId: string): CourseDraft {
  if (document.modules.length <= 1) {
    return document;
  }

  return withModules(
    document,
    document.modules.filter((courseModule) => courseModule.id !== moduleId),
  );
}

export function moveModule(
  document: CourseDraft,
  moduleId: string,
  direction: -1 | 1,
): CourseDraft {
  const index = document.modules.findIndex((courseModule) => courseModule.id === moduleId);
  const target = index + direction;

  if (index < 0 || target < 0 || target >= document.modules.length) {
    return document;
  }

  const modules = [...document.modules];
  const [item] = modules.splice(index, 1);
  if (!item) return document;
  modules.splice(target, 0, item);

  return withModules(document, modules);
}

export function updateModuleTitle(
  document: CourseDraft,
  moduleId: string,
  title: string,
): CourseDraft {
  return withModules(
    document,
    document.modules.map((courseModule) =>
      courseModule.id === moduleId ? { ...courseModule, title } : courseModule,
    ),
  );
}

export function updateLessonTitle(
  document: CourseDraft,
  moduleId: string,
  lessonId: string,
  title: string,
): CourseDraft {
  return withModules(
    document,
    document.modules.map((courseModule) =>
      courseModule.id === moduleId
        ? withLesson(courseModule, lessonId, (lesson) => ({ ...lesson, title }))
        : courseModule,
    ),
  );
}

export function updateLessonBlocks(
  document: CourseDraft,
  moduleId: string,
  lessonId: string,
  blocks: LessonDraft["blocks"],
): CourseDraft {
  return withModules(
    document,
    document.modules.map((courseModule) =>
      courseModule.id === moduleId
        ? withLesson(courseModule, lessonId, (lesson) => ({ ...lesson, blocks }))
        : courseModule,
    ),
  );
}

export function addLesson(document: CourseDraft, moduleId: string, title: string): CourseDraft {
  const courseModule = findModule(document, moduleId);
  if (!courseModule) return document;

  const lesson: LessonDraft = {
    id: `lecon-${crypto.randomUUID()}`,
    title,
    objectives: [],
    blocks: [
      {
        id: `bloc-${crypto.randomUUID()}`,
        type: "paragraph",
        content: [{ type: "text", text: "Commence à écrire cette leçon." }],
      },
    ],
  };

  return withModules(
    document,
    document.modules.map((item) =>
      item.id === moduleId ? { ...item, lessons: [...item.lessons, lesson] } : item,
    ),
  );
}

export function removeLesson(
  document: CourseDraft,
  moduleId: string,
  lessonId: string,
): CourseDraft {
  const courseModule = findModule(document, moduleId);
  if (!courseModule || courseModule.lessons.length <= 1) {
    return document;
  }

  return withModules(
    document,
    document.modules.map((item) =>
      item.id === moduleId
        ? { ...item, lessons: item.lessons.filter((lesson) => lesson.id !== lessonId) }
        : item,
    ),
  );
}

export function moveLesson(
  document: CourseDraft,
  moduleId: string,
  lessonId: string,
  direction: -1 | 1,
): CourseDraft {
  const courseModule = findModule(document, moduleId);
  if (!courseModule) return document;

  const index = courseModule.lessons.findIndex((lesson) => lesson.id === lessonId);
  const target = index + direction;

  if (index < 0 || target < 0 || target >= courseModule.lessons.length) {
    return document;
  }

  const lessons = [...courseModule.lessons];
  const [item] = lessons.splice(index, 1);
  if (!item) return document;
  lessons.splice(target, 0, item);

  return withModules(
    document,
    document.modules.map((module) => (module.id === moduleId ? { ...module, lessons } : module)),
  );
}

export function exerciseRefBlocks(lesson: LessonDraft): ExerciseRefBlock[] {
  return lesson.blocks.filter((block): block is ExerciseRefBlock => block.type === "exerciseRef");
}

export function addExerciseReference(
  document: CourseDraft,
  moduleId: string,
  lessonId: string,
  exercise: ExerciseReferenceInput,
): CourseDraft {
  const courseModule = findModule(document, moduleId);
  if (!courseModule) return document;

  return withModules(
    document,
    document.modules.map((module) => {
      if (module.id !== moduleId) return module;

      return withLesson(module, lessonId, (lesson) => ({
        ...lesson,
        blocks: [
          ...lesson.blocks,
          {
            id: `exercice-${crypto.randomUUID()}`,
            type: "exerciseRef",
            props: {
              exerciseVersionId: exercise.id,
              required: true,
              showHints: true,
              attribution: { authorName: exercise.authorName },
            },
          },
        ],
      }));
    }),
  );
}

export function removeExerciseReference(
  document: CourseDraft,
  moduleId: string,
  lessonId: string,
  blockId: string,
): CourseDraft {
  return withModules(
    document,
    document.modules.map((module) =>
      module.id === moduleId
        ? withLesson(module, lessonId, (lesson) => ({
            ...lesson,
            blocks: lesson.blocks.filter((block) => block.id !== blockId),
          }))
        : module,
    ),
  );
}
