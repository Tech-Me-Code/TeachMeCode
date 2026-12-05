import type { ExerciseAnswer } from "@/domain/exercises/answers";
import type { PlayerExercise } from "./queries";

export function initialAnswer(exercise: PlayerExercise): ExerciseAnswer {
  switch (exercise.type) {
    case "quiz":
      return { type: "quiz", selectedOptionIds: [] };
    case "predict":
      return { type: "predict", selectedOptionId: "" };
    case "parsons":
      return { type: "parsons", orderedLineIds: [] };
    case "fill":
      return { type: "fill", answers: {} };
    case "debug":
      return { type: "debug", selectedOptionId: "" };
  }
}

export function isAnswerEmpty(answer: ExerciseAnswer): boolean {
  switch (answer.type) {
    case "quiz":
      return answer.selectedOptionIds.length === 0;
    case "predict":
    case "debug":
      return answer.selectedOptionId.length === 0;
    case "parsons":
      return answer.orderedLineIds.length === 0;
    case "fill":
      return Object.values(answer.answers).every((value) => value.trim().length === 0);
  }
}
