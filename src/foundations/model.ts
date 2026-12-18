import { courseTypeFor } from "./courseTypes";

export type Guide = {
  goal: string;
  before: string;
  scene: string;
  theory: string[];
  flow: [string, string][];
  cases: [string, string, string][];
  code: string;
  variants: [string, string, string][];
  explain: string;
  follow: [string, string];
  solution: string;
  related: string[];
  source: [string, string];
};

type GuideLoader = () => Promise<Record<string, Guide>>;
const cache = new Map<number, Promise<Record<string, Guide>>>();

function prepareGuides(all: Record<string, Guide>) {
  return Object.fromEntries(
    Object.entries(all).map(([id, guide]) => [
      id,
      courseTypeFor(id) === "lab"
        ? guide
        : {
            ...guide,
            code: "",
            variants: [],
            cases: [],
          },
    ]),
  ) as Record<string, Guide>;
}

function chapterPart(chapter: number, all: Record<string, Guide>) {
  return Object.fromEntries(
    Object.entries(all).filter(([id]) => id.startsWith(chapter + ".")),
  );
}

const loaders: Record<number, GuideLoader> = {
  1: () => import("./basics").then(({ basics }) => chapterPart(1, basics)),
  2: () => import("./basics").then(({ basics }) => chapterPart(2, basics)),
  3: () => import("./core").then(({ core }) => core),
  4: () => import("./special").then(({ special }) => special),
  5: () => import("./rag").then(({ rag }) => rag),
  6: () => import("./agent").then(({ agent }) => agent),
  7: () => import("./evaluation").then(({ evaluation }) => evaluation),
  8: () => import("./performance").then(({ performance }) => performance),
  9: () => import("./safety").then(({ safety }) => safety),
  10: () => import("./assistance").then(({ assistance }) => assistance),
  11: () => import("./advanced").then(({ advanced }) => advanced),
};

export function loadChapter(chapter: number) {
  if (!loaders[chapter])
    return Promise.reject(new Error("未知章节：" + chapter));
  if (!cache.has(chapter))
    cache.set(chapter, loaders[chapter]().then(prepareGuides));
  return cache.get(chapter)!;
}

export async function loadGuide(id: string) {
  return (await loadChapter(Number(id.split(".")[0])))[id];
}

export async function loadAllGuides() {
  const parts = await Promise.all(
    Object.keys(loaders).map((chapter) => loadChapter(Number(chapter))),
  );
  return Object.assign({}, ...parts) as Record<string, Guide>;
}
