import type { Guide } from "./model";
import { chapters } from "../data";

export function buildGuide(
  chapterNumber: number,
  lessonNumber: number,
  source: Guide["source"],
  goal: string,
  scene: string,
  theory: string[],
  flow: Guide["flow"],
  cases: Guide["cases"],
  code: string,
  variants: Guide["variants"],
  explain: string,
  follow: Guide["follow"],
  solution: string,
  related: string[],
): Guide {
  const chapter = chapters[chapterNumber - 1];
  const previous =
    chapterNumber === 1 && lessonNumber === 1
      ? null
      : lessonNumber === 1
        ? chapters[chapterNumber - 2].items.at(-1)!
        : chapter.items[lessonNumber - 2];
  return {
    goal,
    scene,
    before: previous ? previous.id + " " + previous.title : "从这里开始，只需理解输入和预期输出。",
    theory: [chapter.items[lessonNumber - 1].why, ...theory],
    flow,
    cases,
    code,
    variants,
    explain,
    follow,
    solution,
    related,
    source,
  };
}
