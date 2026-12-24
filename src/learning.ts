import {
  chapters,
  lessons,
  projects,
  roles,
  schedule,
  weights,
  type Lesson,
} from "./data";
import { bank, questions } from "./practice";

export const STORAGE_KEY = ["tester", "v2"].join("-");
export const LEGACY_STORAGE_KEY = ["tester", "v1"].join("-");

export type CodeDraft = {
  code: string;
  output: string;
  ranAt: string;
  durationMs: number;
  passed: boolean | null;
};

export type ReviewRecord = {
  due: string;
  interval: number;
  streak: number;
  lastAt: string;
  lastCorrect: boolean;
};

export type ActivityDay = {
  seconds: number;
  lessons: string[];
  reviews: number;
  labs: string[];
};

export type PlanBaseline = "" | "new" | "some" | "experienced";

export type StudyPlan = {
  startDate: string;
  targetDate: string;
  weeklyHours: number;
  baseline: PlanBaseline;
  diagnostic: Record<string, string>;
  useDiagnostic: boolean;
  // Existing v2 plans without this field used all correctly answered chapters.
  skippedChapters?: number[];
};

export type MockItem = {
  lessonId: string;
  answer: string;
  rating: -1 | 0 | 1;
};

export type MockRound = {
  id: string;
  startedAt: string;
  completedAt: string;
  index: number;
  shown: boolean;
  items: MockItem[];
};

export type MockState = {
  active: MockRound | null;
  history: MockRound[];
};

export type Store = {
  version: 2;
  done: string[];
  read: string[];
  stars: string[];
  practice: string[];
  tasks: string[];
  notes: Record<string, string>;
  answers: Record<string, string>;
  role: number;
  dark: boolean;
  review: Record<string, ReviewRecord>;
  drafts: Record<string, CodeDraft>;
  mock: MockState;
  activity: Record<string, ActivityDay>;
  plan: StudyPlan;
  backupAt: string;
};

export type StorageIssue = {
  message: string;
  raw: string;
  source: string;
};

export type LoadedStore = {
  store: Store;
  issue?: StorageIssue;
  migrated?: boolean;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const isInt = (value: unknown, min: number, max: number) =>
  Number.isInteger(value) && Number(value) >= min && Number(value) <= max;

export function localDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  return (
    date.getFullYear() === y &&
    date.getMonth() === m - 1 &&
    date.getDate() === d
  );
}

export function addDays(value: string, days: number) {
  const [y, m, d] = value.split("-").map(Number);
  return localDate(new Date(y, m - 1, d + days, 12));
}

export function daysBetween(from: string, to: string) {
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const a = new Date(fy, fm - 1, fd, 12).getTime();
  const b = new Date(ty, tm - 1, td, 12).getTime();
  return Math.round((b - a) / 86400000);
}

export function defaultPlan(): StudyPlan {
  const startDate = localDate();
  return {
    startDate,
    targetDate: addDays(startDate, 83),
    weeklyHours: 7,
    baseline: "",
    diagnostic: {},
    useDiagnostic: false,
  };
}

export function blankStore(): Store {
  return {
    version: 2,
    done: [],
    read: [],
    stars: [],
    practice: [],
    tasks: [],
    notes: {},
    answers: {},
    role: 0,
    dark: false,
    review: {},
    drafts: {},
    mock: { active: null, history: [] },
    activity: {},
    plan: defaultPlan(),
    backupAt: "",
  };
}

function idSets() {
  return {
    lessons: lessons.map((lesson) => lesson.id),
    practice: Array.from({ length: 24 }, (_, index) => String(index)),
    tasks: projects.flatMap((project, projectIndex) =>
      project.slice(2).map((_, stepIndex) => `${projectIndex}-${stepIndex}`),
    ),
  };
}

function validateBase(value: Record<string, unknown>) {
  const ids = idSets();
  for (const field of ["done", "read", "stars", "practice", "tasks"] as const) {
    const valid =
      field === "practice"
        ? ids.practice
        : field === "tasks"
          ? ids.tasks
          : ids.lessons;
    const list = value[field];
    if (
      !Array.isArray(list) ||
      list.some((item) => typeof item !== "string" || !valid.includes(item)) ||
      new Set(list).size !== list.length
    )
      throw new Error();
  }
  if (
    !isInt(value.role, 0, roles.length - 1) ||
    typeof value.dark !== "boolean" ||
    !isObject(value.notes) ||
    !isObject(value.answers)
  )
    throw new Error();
  if (
    Object.entries(value.notes).some(
      ([lessonId, note]) =>
        !ids.lessons.includes(lessonId) || typeof note !== "string",
    ) ||
    Object.entries(value.answers).some(
      ([questionKey, answer]) =>
        typeof answer !== "string" ||
        !bank.some(
          (question) =>
            question.key === questionKey &&
            [question.a, question.b].includes(answer),
        ),
    )
  )
    throw new Error();
}

function validateDraft(value: unknown): value is CodeDraft {
  return (
    isObject(value) &&
    typeof value.code === "string" &&
    value.code.length <= 200000 &&
    typeof value.output === "string" &&
    value.output.length <= 20000 &&
    typeof value.ranAt === "string" &&
    value.ranAt.length <= 40 &&
    typeof value.durationMs === "number" &&
    Number.isFinite(value.durationMs) &&
    value.durationMs >= 0 &&
    (value.passed === null || value.passed === true || value.passed === false)
  );
}

function validateRound(value: unknown): value is MockRound {
  if (
    !isObject(value) ||
    typeof value.id !== "string" ||
    value.id.length < 1 ||
    typeof value.startedAt !== "string" ||
    typeof value.completedAt !== "string" ||
    !isInt(value.index, 0, 4) ||
    typeof value.shown !== "boolean" ||
    !Array.isArray(value.items) ||
    value.items.length !== 5
  )
    return false;
  return value.items.every(
    (item) =>
      isObject(item) &&
      typeof item.lessonId === "string" &&
      lessons.some((lesson) => lesson.id === item.lessonId) &&
      typeof item.answer === "string" &&
      item.answer.length <= 12000 &&
      typeof item.rating === "number" &&
      [-1, 0, 1].includes(item.rating),
  );
}

function validateV2(value: Record<string, unknown>) {
  validateBase(value);
  if (
    value.version !== 2 ||
    typeof value.backupAt !== "string" ||
    (value.backupAt !== "" && Number.isNaN(Date.parse(value.backupAt))) ||
    !isObject(value.review) ||
    !isObject(value.drafts) ||
    !isObject(value.mock) ||
    !isObject(value.activity) ||
    !isObject(value.plan)
  )
    throw new Error();

  for (const [questionKey, review] of Object.entries(value.review)) {
    if (
      !bank.some((question) => question.key === questionKey) ||
      !isObject(review) ||
      !validDate(review.due) ||
      !isInt(review.interval, 1, 365) ||
      !isInt(review.streak, 0, 999) ||
      typeof review.lastAt !== "string" ||
      typeof review.lastCorrect !== "boolean"
    )
      throw new Error();
  }
  for (const [draftKey, draft] of Object.entries(value.drafts)) {
    if (!draftKey || draftKey.length > 120 || !validateDraft(draft))
      throw new Error();
  }

  const mock = value.mock;
  if (
    !(mock.active === null || validateRound(mock.active)) ||
    !Array.isArray(mock.history) ||
    mock.history.length > 20 ||
    !mock.history.every(validateRound)
  )
    throw new Error();

  for (const [date, activity] of Object.entries(value.activity)) {
    if (
      !validDate(date) ||
      !isObject(activity) ||
      typeof activity.seconds !== "number" ||
      !Number.isFinite(activity.seconds) ||
      activity.seconds < 0 ||
      activity.seconds > 86400 ||
      !Array.isArray(activity.lessons) ||
      activity.lessons.some(
        (lessonId) =>
          typeof lessonId !== "string" ||
          !lessons.some((l) => l.id === lessonId),
      ) ||
      new Set(activity.lessons).size !== activity.lessons.length ||
      !isInt(activity.reviews, 0, 10000) ||
      !Array.isArray(activity.labs) ||
      activity.labs.some(
        (labId) =>
          typeof labId !== "string" ||
          !Array.from({ length: 24 }, (_, index) => String(index)).includes(
            labId,
          ),
      ) ||
      new Set(activity.labs).size !== activity.labs.length
    )
      throw new Error();
  }

  const plan = value.plan;
  if (
    !validDate(plan.startDate) ||
    !validDate(plan.targetDate) ||
    daysBetween(plan.startDate, plan.targetDate) < 0 ||
    typeof plan.weeklyHours !== "number" ||
    !Number.isFinite(plan.weeklyHours) ||
    plan.weeklyHours < 1 ||
    plan.weeklyHours > 40 ||
    !["", "new", "some", "experienced"].includes(String(plan.baseline)) ||
    !isObject(plan.diagnostic) ||
    typeof plan.useDiagnostic !== "boolean"
  )
    throw new Error();
  if (
    plan.skippedChapters !== undefined &&
    (!Array.isArray(plan.skippedChapters) ||
      !plan.skippedChapters.every((c) => isInt(c, 0, chapters.length - 1)))
  )
    throw new Error();
  for (const [chapter, answer] of Object.entries(plan.diagnostic)) {
    if (
      !/^\d+$/.test(chapter) ||
      !chapters[Number(chapter)] ||
      typeof answer !== "string" ||
      !answer
    )
      throw new Error();
  }
  return value as Store;
}

function validateLegacy(value: unknown) {
  if (!isObject(value)) throw new Error();
  validateBase(value);
  return value as Omit<
    Store,
    "version" | "review" | "drafts" | "mock" | "activity" | "plan" | "backupAt"
  >;
}

function migrateLegacy(value: ReturnType<typeof validateLegacy>): Store {
  const today = localDate();
  const review = Object.fromEntries(
    Object.keys(value.answers).map((questionKey) => [
      questionKey,
      {
        due: today,
        interval: 1,
        streak: 0,
        lastAt: "",
        lastCorrect: false,
      },
    ]),
  );
  return {
    version: 2,
    ...value,
    review,
    drafts: {},
    mock: { active: null, history: [] },
    activity: {},
    plan: defaultPlan(),
    backupAt: "",
  };
}

export function loadStore(): LoadedStore {
  const current = localStorage.getItem(STORAGE_KEY);
  if (current !== null) {
    try {
      const parsed = JSON.parse(current);
      if (!isObject(parsed)) throw new Error();
      return { store: validateV2(parsed) };
    } catch {
      return {
        store: blankStore(),
        issue: {
          message:
            "检测到本地学习记录无法读取。原始内容已保留，网站不会用空进度覆盖它。",
          raw: current,
          source: STORAGE_KEY,
        },
      } as LoadedStore;
    }
  }

  const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (legacy !== null) {
    try {
      return {
        store: migrateLegacy(validateLegacy(JSON.parse(legacy))),
        migrated: true,
      };
    } catch {
      return {
        store: blankStore(),
        issue: {
          message:
            "检测到旧版本学习记录无法读取。原始内容已保留，网站不会用空进度覆盖它。",
          raw: legacy,
          source: LEGACY_STORAGE_KEY,
        },
      };
    }
  }
  return { store: blankStore() };
}

export function saveStore(store: Store) {
  validateV2(store);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function parseBackup(text: string): Store {
  const parsed = JSON.parse(text);
  if (!isObject(parsed)) throw new Error();
  if (parsed.version === 2) return validateV2(parsed);
  return migrateLegacy(validateLegacy(parsed));
}

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30, 60];

export function nextReview(
  previous: ReviewRecord | undefined,
  correct: boolean,
  today = localDate(),
): ReviewRecord {
  // Early practice must not postpone an already scheduled review.
  if (correct && previous?.lastCorrect && previous.due > today) return previous;
  const streak = correct ? (previous?.streak || 0) + 1 : 0;
  const interval = correct
    ? REVIEW_INTERVALS[
        Math.min(Math.max(streak - 1, 0), REVIEW_INTERVALS.length - 1)
      ]
    : 1;
  return {
    due: addDays(today, interval),
    interval,
    streak,
    lastAt: new Date().toISOString(),
    lastCorrect: correct,
  };
}

function emptyDay(): ActivityDay {
  return { seconds: 0, lessons: [], reviews: 0, labs: [] };
}

export function touchActivity(
  activity: Record<string, ActivityDay>,
  change: {
    date?: string;
    seconds?: number;
    lessonId?: string;
    review?: boolean;
    labId?: string;
  } = {},
) {
  const date = change.date || localDate();
  const previous = activity[date] || emptyDay();
  const lessonsToday =
    change.lessonId && !previous.lessons.includes(change.lessonId)
      ? [...previous.lessons, change.lessonId]
      : previous.lessons;
  const labsToday =
    change.labId && !previous.labs.includes(change.labId)
      ? [...previous.labs, change.labId]
      : previous.labs;
  return {
    ...activity,
    [date]: {
      seconds: Math.min(
        86400,
        Math.round((previous.seconds + (change.seconds || 0)) * 10) / 10,
      ),
      lessons: lessonsToday,
      reviews: previous.reviews + (change.review ? 1 : 0),
      labs: labsToday,
    },
  };
}

export function activityTotal(day: ActivityDay | undefined) {
  return (
    (day?.seconds || 0) +
    (day?.lessons.length || 0) +
    (day?.reviews || 0) +
    (day?.labs.length || 0)
  );
}

export function studyStreak(
  activity: Record<string, ActivityDay>,
  today = localDate(),
) {
  let cursor = today;
  if (!activityTotal(activity[cursor])) cursor = addDays(cursor, -1);
  let days = 0;
  while (activityTotal(activity[cursor]) > 0 && days < 3650) {
    days += 1;
    cursor = addDays(cursor, -1);
  }
  return days;
}

export const diagnosticQuestions = chapters.map((chapter) => {
  const lesson = chapter.items[Math.min(1, chapter.items.length - 1)];
  return questions(lesson)[0];
});

export function diagnosticResult(plan: StudyPlan) {
  const answered = diagnosticQuestions.filter(
    (question) => plan.diagnostic[String(question.l.c)],
  );
  const correct = answered.filter(
    (question) => plan.diagnostic[String(question.l.c)] === question.a,
  );
  return { answered, correct };
}

export function baselineFromDiagnostic(correct: number) {
  if (correct <= 2) return "new" as const;
  if (correct <= 7) return "some" as const;
  return "experienced" as const;
}

export type AdaptiveWeek = {
  order: number;
  title: string;
  startDate: string;
  endDate: string;
  lessons: Lesson[];
  minutes: number;
};

export type AdaptivePlan = {
  weeks: AdaptiveWeek[];
  totalMinutes: number;
  weeklyMinutes: number;
  finishDate: string;
  targetDate: string;
  targetWeeks: number;
  onTrack: boolean;
  skippedByDiagnostic: number;
};

export function lessonMinutes(lesson: Lesson) {
  const chapter = chapters[lesson.c];
  const base = chapter.p === 0 ? 28 : chapter.p === 1 ? 34 : 38;
  return base + ([3, 4, 5, 6].includes(lesson.c) ? 8 : 0);
}

export function buildAdaptivePlan(store: Store): AdaptivePlan {
  const today = localDate();
  const plan = store.plan;
  const targetWeeks = Math.max(
    1,
    Math.ceil(
      Math.max(0, daysBetween(plan.startDate, plan.targetDate) + 1) / 7,
    ),
  );
  const scheduleStart = plan.startDate > today ? plan.startDate : today;
  const strongChapters = new Set(
    plan.useDiagnostic
      ? diagnosticQuestions
          .filter(
            (question) => plan.diagnostic[String(question.l.c)] === question.a,
          )
          .map((question) => question.l.c)
          .filter(
            (c) => !plan.skippedChapters || plan.skippedChapters.includes(c),
          )
      : [],
  );
  const ordered = schedule.flatMap((group) =>
    [...group].sort(
      (a, b) =>
        weights[store.role][b.c] - weights[store.role][a.c] ||
        a.c - b.c ||
        a.i - b.i,
    ),
  );
  const pending = ordered.filter(
    (lesson) =>
      !store.done.includes(lesson.id) && !strongChapters.has(lesson.c),
  );
  const skippedByDiagnostic = ordered.filter(
    (lesson) => !store.done.includes(lesson.id) && strongChapters.has(lesson.c),
  ).length;
  const weeklyMinutes = Math.round(plan.weeklyHours * 60);

  const groups: Lesson[][] = [];
  let group: Lesson[] = [];
  let used = 0;
  for (const lesson of pending) {
    const minutes = lessonMinutes(lesson);
    if (group.length && used + minutes > weeklyMinutes) {
      groups.push(group);
      group = [];
      used = 0;
    }
    group.push(lesson);
    used += minutes;
  }
  if (group.length) groups.push(group);

  const weeks = groups.map((group, index) => {
    const names = Array.from(
      new Set(group.map((lesson) => chapters[lesson.c].name)),
    );
    const title =
      names.slice(0, 2).join("、") +
      (names.length > 2 ? `等 ${names.length} 个模块` : "");
    return {
      order: index + 1,
      title,
      startDate: addDays(scheduleStart, index * 7),
      endDate: addDays(scheduleStart, index * 7 + 6),
      lessons: group,
      minutes: group.reduce(
        (total, lesson) => total + lessonMinutes(lesson),
        0,
      ),
    };
  });
  const totalMinutes = pending.reduce(
    (total, lesson) => total + lessonMinutes(lesson),
    0,
  );
  const finishDate = weeks.length
    ? addDays(scheduleStart, weeks.length * 7 - 1)
    : today;
  return {
    weeks,
    totalMinutes,
    weeklyMinutes,
    finishDate,
    targetDate: plan.targetDate,
    targetWeeks,
    onTrack: finishDate <= plan.targetDate,
    skippedByDiagnostic,
  };
}
