import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { UpdatesPage } from "./UpdatesPage";
import {
  LayoutDashboard,
  Network,
  BookOpen,
  FlaskConical,
  Route,
  BriefcaseBusiness,
  Blocks,
  ChartNoAxesCombined,
  History,
  Search,
  Moon,
  Sun,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  PanelLeft,
  Target,
  ClipboardCheck,
  CodeXml,
  BrainCircuit,
  Bot,
  Database,
  Workflow,
  Gauge,
  ShieldCheck,
  WandSparkles,
  Layers3,
  Bookmark,
  Check,
  X,
  Plus,
  Minus,
  RotateCcw,
  Download,
  Upload,
  CircleCheck,
  ArrowUpRight,
  BookOpenCheck,
  ChartPie,
  CalendarDays,
  Clock3,
  Flag,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";
import {
  chapters,
  lessons,
  Lesson,
  roles,
  weights,
  tools,
  toolGroups,
  toolRoutes,
  toolStacks,
  chapterToolIds,
  projects,
} from "./data";
import { labs, demo, scripts, questions, bank } from "./practice";
import { loadAllGuides, loadGuide, type Guide } from "./foundations/model";
import {
  GuideBody,
  Contents,
  PythonBox,
  More,
  InterviewReference,
} from "./foundations/Reader";
import {
  courseTypeFor,
  courseTypeMeta,
  courseTypeOrder,
} from "./foundations/courseTypes";
import { deep } from "./deep";
import {
  addDays,
  baselineFromDiagnostic,
  blankStore,
  buildAdaptivePlan,
  daysBetween,
  diagnosticQuestions,
  diagnosticResult,
  loadStore,
  localDate,
  lessonMinutes,
  nextReview,
  parseBackup,
  saveStore,
  studyStreak,
  touchActivity,
  type AdaptivePlan,
  type CodeDraft,
  type MockRound,
  type PlanBaseline,
  type StorageIssue,
  type Store,
  type StudyPlan,
} from "./learning";
import report from "../AI测试工程师招聘与技能树.md?raw";
import tasks from "./tasks.txt?raw";
import "./style.css";
const taskList = tasks.trim().split("\n");
const toolMap = new Map(tools.map((tool) => [tool.id, tool]));
const icons = [
  ClipboardCheck,
  CodeXml,
  BrainCircuit,
  Bot,
  Database,
  Workflow,
  Target,
  Gauge,
  ShieldCheck,
  WandSparkles,
  Layers3,
];
const colors = [
  "purple",
  "blue",
  "orange",
  "green",
  "pink",
  "purple",
  "blue",
  "orange",
  "green",
  "pink",
  "purple",
];
const nav = [
  "学习概览",
  "技能树",
  "课程中心",
  "实战实验室",
  "学习路线",
  "求职与面试",
  "工具导航",
  "我的学习",
  "更新日志",
];
const ni = [
  LayoutDashboard,
  Network,
  BookOpen,
  FlaskConical,
  Route,
  BriefcaseBusiness,
  Blocks,
  ChartNoAxesCombined,
  History,
];
const routes = [
  "home",
  "tree",
  "courses",
  "labs",
  "path",
  "jobs",
  "tools",
  "me",
  "changelog",
];
const fmt = (n: number) => String(n).padStart(2, "0");
const pc = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);
const go = (path: string) => {
  location.hash = path;
};
const labsForChapter = (c: number) => [c, c + labs.length];
const link = (l: Lesson) => "lesson/" + l.id;
const prior = (c: number) => "P" + chapters[c].p;
function Badge({ c }: { c: number }) {
  const Icon = icons[c];
  return (
    <span className={"badge " + colors[c]}>
      <Icon size={23} />
    </span>
  );
}
function Bar({ value }: { value: number }) {
  return (
    <div className="bar">
      <div style={{ width: value + "%" }} />
    </div>
  );
}
function Heading({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="heading">
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}
function ToolsPage() {
  const [group, setGroup] = useState("全部"),
    [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const visible = tools.filter(
    (tool) =>
      (group === "全部" || tool.group === group) &&
      (!keyword ||
        [tool.name, tool.summary, tool.when, tool.quickStart]
          .join(" ")
          .toLowerCase()
          .includes(keyword)),
  );
  const jump = (id: string) => {
    setGroup("全部");
    setQuery("");
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document
          .getElementById("tool-" + id)
          ?.scrollIntoView({ behavior: "smooth", block: "center" }),
      ),
    );
  };
  return (
    <>
      <Heading
        title="工具导航"
        sub="按真实测试任务选工具：先看什么时候用，再用最小命令上手，最后回到官方文档。"
      />
      <section className="tool-routes" aria-label="按任务快速定位工具">
        <div className="tool-section-title">
          <b>先按任务找</b>
          <span>点击直接定位工具</span>
        </div>
        <div className="tool-route-grid">
          {toolRoutes.map(([label, id]) => (
            <button type="button" key={label} onClick={() => jump(id)}>
              <span>{label}</span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      </section>
      <div className="tool-toolbar">
        <div className="tabs tool-tabs" role="tablist" aria-label="工具分类">
          {["全部", ...toolGroups].map((name) => (
            <button
              type="button"
              key={name}
              className={group === name ? "chosen" : ""}
              role="tab"
              aria-selected={group === name}
              onClick={() => setGroup(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <label className="tool-search">
          <Search size={16} />
          <input
            aria-label="搜索工具、使用场景或命令"
            placeholder="搜索工具、场景或命令"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <p className="tool-count">
        当前显示 {visible.length} / {tools.length} 个工具
      </p>
      {visible.length ? (
        <div className="tool-grid">
          {visible.map((tool, index) => (
            <article className="tool-card" id={"tool-" + tool.id} key={tool.id}>
              <div className="tool-card-head">
                <span className="tag">{tool.group}</span>
                <span className="tool-index">{fmt(index + 1)}</span>
              </div>
              <h2>{tool.name}</h2>
              <p className="tool-summary">{tool.summary}</p>
              <div className="tool-when">
                <b>什么时候用</b>
                <p>{tool.when}</p>
              </div>
              <div className="tool-quick">
                <span>最小上手</span>
                <code>{tool.quickStart}</code>
              </div>
              <a href={tool.url} target="_blank" rel="noreferrer">
                官方文档 <ArrowUpRight size={15} />
              </a>
            </article>
          ))}
        </div>
      ) : (
        <div className="tool-empty">
          <b>没有匹配的工具</b>
          <p>换一个场景关键词，或清除筛选查看全部工具。</p>
          <button
            className="secondary"
            onClick={() => {
              setGroup("全部");
              setQuery("");
            }}
          >
            清除筛选
          </button>
        </div>
      )}
      <section className="tool-stacks">
        <div className="tool-section-title">
          <b>推荐组合</b>
          <span>真实验收任务通常需要两到三个工具配合</span>
        </div>
        <div className="tool-stack-grid">
          {toolStacks.map((stack) => (
            <article key={stack.title}>
              <h3>{stack.title}</h3>
              <div className="tool-stack-flow">
                {stack.tools.map((id, index) => {
                  const tool = toolMap.get(id);
                  return tool ? (
                    <React.Fragment key={id}>
                      <button type="button" onClick={() => jump(id)}>
                        {tool.name}
                      </button>
                      {index < stack.tools.length - 1 && (
                        <Plus size={14} aria-hidden="true" />
                      )}
                    </React.Fragment>
                  ) : null;
                })}
              </div>
              <p>{stack.output}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
function App() {
  const [loaded] = useState(loadStore),
    [s, set] = useState(loaded.store),
    [storageIssue, setStorageIssue] = useState<StorageIssue | undefined>(
      loaded.issue,
    ),
    [hash, setHash] = useState(location.hash.slice(1)),
    [search, open] = useState(false),
    [query, filter] = useState(""),
    [menu, toggle] = useState(false),
    [error, warn] = useState(""),
    [guides, cacheGuide] = useState<Record<string, Guide>>({}),
    [guideState, setGuideState] = useState({ id: "", error: "" }),
    [searchIndex, setSearchIndex] = useState<Record<string, string>>({}),
    [searchIndexState, setSearchIndexState] = useState<
      "idle" | "loading" | "ready" | "error"
    >("idle"),
    [correction, setCorrection] = useState(""),
    [returnTo, setReturnTo] = useState(""),
    lastInputAt = useRef(Date.now());
  const change = (v: Partial<Store>) => set((prev) => ({ ...prev, ...v }));
  const flip = (k: "done" | "stars" | "practice" | "tasks", id: string) =>
    set((prev) => {
      const present = prev[k].includes(id);
      return {
        ...prev,
        [k]: present ? prev[k].filter((item) => item !== id) : [...prev[k], id],
        activity:
          k === "practice" && !present
            ? touchActivity(prev.activity, { labId: id })
            : prev.activity,
      };
    });
  const saveDraft = (draftKey: string, patch: Partial<CodeDraft>) =>
    set((prev) => {
      const current = prev.drafts[draftKey] || {
        code: "",
        output: "",
        ranAt: "",
        durationMs: 0,
        passed: null,
      };
      return {
        ...prev,
        drafts: {
          ...prev.drafts,
          [draftKey]: { ...current, ...patch },
        },
      };
    });
  const answerQuestion = (questionKey: string, answer: string) =>
    set((prev) => {
      const question = bank.find((item) => item.key === questionKey)!;
      const correct = answer === question.a;
      return {
        ...prev,
        answers: { ...prev.answers, [questionKey]: answer },
        review: {
          ...prev.review,
          [questionKey]: nextReview(prev.review[questionKey], correct),
        },
        activity: touchActivity(prev.activity, { review: true }),
      };
    });
  const [page = "home", param] = hash.split("/"),
    current = lessons.find((l) => l.id === param);
  const section = page === "lesson" ? 2 : Math.max(0, routes.indexOf(page));
  const done = (l: Lesson) => s.done.includes(l.id),
    rate = (list: Lesson[]) => pc(list.filter(done).length, list.length);
  const adaptive = buildAdaptivePlan(s);
  const plannedLessons = adaptive.weeks.flatMap((item) => item.lessons);
  const last = s.read
    .map((id) => lessons.find((l) => l.id === id)!)
    .find((l) => plannedLessons.some((item) => item.id === l.id));
  const next = last || plannedLessons[0];
  const nextPath = next
    ? link(next)
    : adaptive.skippedByDiagnostic
      ? "path"
      : "labs/projects";
  const nextLabel = next
    ? last
      ? "继续学习"
      : s.done.length
        ? "学习下一课"
        : "开始学习"
    : adaptive.skippedByDiagnostic
      ? "调整跳过的章节"
      : "前往综合项目";
  const nextHint = next
    ? (last ? "上次读到这里" : "按路线顺序") +
      " · 约 " +
      lessonMinutes(next) +
      " 分钟"
    : adaptive.skippedByDiagnostic
      ? "还有 " + adaptive.skippedByDiagnostic + " 节已跳过"
      : "全部课程已掌握";
  const wrong = bank.filter(
      (q) => s.answers[q.key] && s.answers[q.key] !== q.a,
    ),
    attempts = Object.keys(s.answers).length;
  const today = localDate();
  const todayActivity = s.activity[today];
  const dueQuestions = bank.filter((question) => {
    const review = s.review[question.key];
    return review && review.due <= today;
  });
  const upcoming = Object.values(s.review)
    .map((item) => item.due)
    .filter((date) => date > today)
    .sort();
  const reviewHint = upcoming.length
    ? (upcoming[0] === addDays(today, 1) ? "明天" : upcoming[0]) +
      "复习 " +
      upcoming.filter((date) => date === upcoming[0]).length +
      " 道题"
    : "完成自测后自动安排复习";
  const streak = studyStreak(s.activity);
  const chapterLabs = next ? labsForChapter(next.c) : [];
  const nextLab = [
    ...chapterLabs,
    ...Array.from({ length: labs.length + scripts.length }, (_, i) => i),
  ].find((i) => !s.practice.includes(String(i)));
  const hasLearningData =
    s.done.length > 0 ||
    Object.keys(s.answers).length > 0 ||
    Object.keys(s.drafts).length > 0;
  const backupOld =
    hasLearningData &&
    daysBetween(
      s.backupAt
        ? localDate(new Date(s.backupAt))
        : Object.keys(s.activity).sort()[0] || today,
      today,
    ) >= 14;
  const week =
    Math.max(
      0,
      adaptive.weeks.findIndex((item) =>
        item.lessons.some((lesson) => lesson.id === next?.id),
      ),
    ) + 1;
  const match = weights[s.role].reduce(
    (a, w, i) => a + (w * rate(chapters[i].items)) / 100,
    0,
  );
  useEffect(() => {
    if (page !== "lesson" || !current || guides[current.id]) return;
    let active = true;
    setGuideState({ id: current.id, error: "" });
    loadGuide(current.id)
      .then((guide) => {
        if (active && guide)
          cacheGuide((previous) => ({ ...previous, [current.id]: guide }));
      })
      .catch(() => {
        if (active)
          setGuideState({
            id: current.id,
            error: "本节详课加载失败，请检查网络或稍后重试。",
          });
      });
    return () => {
      active = false;
    };
  }, [page, current?.id, guides]);
  useEffect(() => {
    if (
      !search ||
      searchIndexState === "loading" ||
      searchIndexState === "ready"
    )
      return;
    setSearchIndexState("loading");
    loadAllGuides()
      .then((all) => {
        setSearchIndex(
          Object.fromEntries(
            Object.entries(all).map(([id, guide]) => [
              id,
              JSON.stringify(guide).toLowerCase(),
            ]),
          ),
        );
        setSearchIndexState("ready");
      })
      .catch(() => {
        setSearchIndexState("error");
      });
  }, [search, searchIndexState]);
  useEffect(() => {
    if (storageIssue) return;
    try {
      saveStore(s);
    } catch {
      warn("浏览器未能保存记录，请前往我的学习导出备份。");
    }
    document.documentElement.classList.toggle("dark", s.dark);
  }, [s, storageIssue]);
  useEffect(() => {
    const active = () => {
      lastInputAt.current = Date.now();
    };
    const events: (keyof WindowEventMap)[] = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((event) =>
      window.addEventListener(event, active, { passive: true }),
    );
    const timer = window.setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastInputAt.current < 120000
      )
        set((prev) => ({
          ...prev,
          activity: touchActivity(prev.activity, { seconds: 15 }),
        }));
    }, 15000);
    return () => {
      events.forEach((event) => window.removeEventListener(event, active));
      window.clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    const route = (event: HashChangeEvent) => {
      const from = new URL(event.oldURL).hash.slice(1);
      setCorrection("");
      setReturnTo(from);
      setHash(location.hash.slice(1));
      window.scrollTo(0, 0);
      open(false);
      toggle(false);
    };
    const keys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        open(true);
      }
      if (e.key === "Escape") {
        open(false);
        toggle(false);
      }
    };
    window.addEventListener("hashchange", route);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", route);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    document.title = (current?.title || nav[section]) + " · AI Tester";
    if (page === "lesson" && current)
      set((prev) => ({
        ...prev,
        read: [current.id, ...prev.read.filter((id) => id !== current.id)],
        activity: touchActivity(prev.activity, { lessonId: current.id }),
      }));
  }, [hash]);
  const quiz = (l: Lesson, onlyWrong = false) => (
    <Quiz
      key={l.id}
      list={questions(l).filter(
        (q) => !onlyWrong || wrong.some((w) => w.key === q.key),
      )}
      s={s}
      answer={(key, value) => {
        if (onlyWrong)
          setCorrection(
            wrong.find((q) => q.key === key)?.a === value
              ? l.title + " · 已订正"
              : "",
          );
        answerQuestion(key, value);
      }}
    />
  );
  const stats = (
    <div className="stats">
      {[ChartPie, BookOpenCheck, FlaskConical, Target].map((I, i) => (
        <button
          key={i}
          className="card stat"
          onClick={() => go(["path", "courses", "labs", "me/review"][i])}
        >
          <span className={"badge " + ["purple", "blue", "green", "orange"][i]}>
            <I size={24} />
          </span>
          <span>
            {["总体进度", "已掌握知识点", "完成实验", "测验正确率"][i]}
            <strong>
              {
                [
                  rate(lessons),
                  s.done.length,
                  s.practice.length,
                  attempts ? pc(attempts - wrong.length, attempts) : "—",
                ][i]
              }
              <small>{["%", " / 133", " / 24", "%"][i]}</small>
            </strong>
          </span>
        </button>
      ))}
    </div>
  );
  const chapterRow = (c: number) => {
    const ch = chapters[c],
      r = rate(ch.items);
    return (
      <button
        className="module"
        key={c}
        onClick={() =>
          go(
            page === "courses" && Number(param) === c + 1
              ? "courses"
              : "courses/" + (c + 1),
          )
        }
      >
        <Badge c={c} />
        <div className="grow">
          <b>{ch.name}</b>
          <div className="muted">
            第 {fmt(c + 1)} 章 <em /> {ch.items.length} 个知识点
          </div>
        </div>
        <div className="progress">
          <Bar value={r} />
          <span>{r}%</span>
        </div>
        <ChevronRight className="muted" size={17} />
      </button>
    );
  };
  const lessonRow = (l: Lesson) => (
    <button
      key={l.id}
      className={"lessonrow " + (done(l) ? "finished" : "")}
      onClick={() => go(link(l))}
    >
      {done(l) ? (
        <CircleCheck size={18} />
      ) : (
        <span className="num">{l.id}</span>
      )}
      <span className="grow">{l.title}</span>
      <span className={"lesson-type " + courseTypeFor(l.id)}>
        {courseTypeMeta[courseTypeFor(l.id)].short}
      </span>
      <small>
        {done(l) ? "已掌握" : s.read.includes(l.id) ? "学习中" : ""}
      </small>
      <ChevronRight size={16} />
    </button>
  );
  const selector = (
    <select
      aria-label="目标岗位"
      value={s.role}
      onChange={(e) => change({ role: +e.target.value })}
    >
      {roles.map((r, i) => (
        <option key={r} value={i}>
          {r}
        </option>
      ))}
    </select>
  );
  const continueButton = (
    <button className="text" onClick={() => go(nextPath)}>
      {nextLabel}
      {next && " · " + next.id + " " + next.title} <ArrowRight size={15} />
    </button>
  );
  const home = (
    <>
      <div className="hero">
        <div className="copy">
          <div className="eyebrow">
            <span />
            AI TESTER ROADMAP
          </div>
          <h1>AI 测试工程师成长之路</h1>
          <p>从软件测试到大模型评测，系统掌握 AI 测试核心技能。</p>
          <div className="actions">
            <button className="primary" onClick={() => go(nextPath)}>
              {nextLabel}
              <ArrowRight size={17} />
            </button>
            <button className="secondary" onClick={() => go("tree")}>
              <Network size={17} />
              查看技能树
            </button>
          </div>
        </div>
        <img src="./hero.svg" alt="AI 测试工作台与验证流程插画" />
      </div>
      {stats}
      {s.done.length < 3 && (
        <section className="card transition-entry">
          <div className="transition-copy">
            <span className="tag">传统测试转型</span>
            <h2>你已经会做测试，接下来只需换一套对象</h2>
            <p>
              接口、用例、缺陷和回归能力都能继续用。先选一个熟悉入口，把断言对象从页面和接口扩展到模型、证据链与系统状态。
            </p>
            <button className="text" onClick={() => go("path")}>
              {s.plan.useDiagnostic
                ? "查看诊断与路线"
                : "不确定从哪开始？做 11 题诊断"}{" "}
              <ArrowRight size={15} />
            </button>
          </div>
          <div className="transition-grid">
            {[
              ["1.4", "接口契约", "从响应断言进入模型 API"],
              ["4.2", "幻觉检测", "把“答得对不对”拆成证据"],
              ["5.1", "RAG 检索", "沿证据链定位答案丢在哪"],
            ].map(([id, title, desc]) => (
              <button key={id} onClick={() => go("lesson/" + id)}>
                <span>{id}</span>
                <b>{title}</b>
                <small>{desc}</small>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        </section>
      )}
      <section className="card today-card">
        <div className="row title">
          <div>
            <h2>今天学什么</h2>
            <p>
              连续学习 {streak} 天 · 今日读过{" "}
              {todayActivity?.lessons.length || 0} 节 · 作答{" "}
              {todayActivity?.reviews || 0} 次
            </p>
          </div>
          <span className="tag">
            今日 {Math.round((todayActivity?.seconds || 0) / 60)} 分钟
          </span>
        </div>
        <div className="today-grid">
          <button onClick={() => go(nextPath)}>
            <BookOpen size={20} />
            <span>
              <b>{next ? next.id + " " + next.title : nextLabel}</b>
              <small>{nextHint}</small>
            </span>
            <ArrowRight size={17} />
          </button>
          <button onClick={() => go("me/due")}>
            <RefreshCw size={20} />
            <span>
              <b>
                {dueQuestions.length
                  ? "今日待复习 " + dueQuestions.length + " 道"
                  : upcoming.length
                    ? "今天没有到期题"
                    : "间隔复习"}
              </b>
              <small>
                {dueQuestions.length ? "重新作答，查看解析" : reviewHint}
              </small>
            </span>
            <ArrowRight size={17} />
          </button>
          <button
            onClick={() =>
              go(nextLab === undefined ? "labs/projects" : `labs/${nextLab}`)
            }
          >
            <FlaskConical size={20} />
            <span>
              <b>
                {nextLab === undefined
                  ? "完成综合项目"
                  : chapterLabs.includes(nextLab)
                    ? "本章配套实验"
                    : "做一项实验"}
              </b>
              <small>
                {nextLab === undefined
                  ? "用三个项目检查综合能力"
                  : nextLab >= labs.length
                    ? scripts[nextLab - labs.length][0]
                    : labs[nextLab][0]}
              </small>
            </span>
            <ArrowRight size={17} />
          </button>
        </div>
        <div className="actions today-followup">
          {!!wrong.length && (
            <button className="text" onClick={() => go("me/review")}>
              订正 {wrong.length} 道错题 <ChevronRight size={15} />
            </button>
          )}
          {(s.mock.active ||
            s.mock.history[0]?.items.some((item) => item.rating === 0)) && (
            <button className="text" onClick={() => go("jobs/mock")}>
              {s.mock.active ? "继续模拟面试" : "复盘上次面试"}{" "}
              <ChevronRight size={15} />
            </button>
          )}
        </div>
        {backupOld && (
          <button className="backup-reminder" onClick={() => go("me/backup")}>
            <ShieldAlert size={17} />
            已经较长时间没有备份本地学习记录，前往数据备份
            <ArrowRight size={16} />
          </button>
        )}
      </section>
      <div className="columns">
        <section className="card">
          <div className="row title">
            <h2>学习模块</h2>
            <button className="text" onClick={() => go("courses")}>
              查看全部 <ChevronRight size={15} />
            </button>
          </div>
          {chapters.slice(0, 5).map((ch) => chapterRow(ch.c))}
        </section>
        <div className="stack">
          <section className="card radar">
            <div className="row title">
              <h2>能力雷达</h2>
              <button className="text" onClick={() => go("jobs")}>
                岗位匹配
                <ChevronRight size={15} />
              </button>
            </div>
            <Radar rate={rate} role={s.role} />
          </section>
          <section className="card plan">
            <div className="row">
              <h2>学习计划</h2>
              <span className="tag">
                {adaptive.weeks.length
                  ? `第 ${week || 1} / ${adaptive.weeks.length} 周`
                  : adaptive.skippedByDiagnostic
                    ? "路线内已学完"
                    : "全部课程已掌握"}
              </span>
            </div>
            <button className="row" onClick={() => go("path/" + (week || 1))}>
              <CalendarDays size={19} />
              {adaptive.weeks[Math.max(0, week - 1)]?.title ||
                "查看剩余学习计划"}
              <ChevronRight size={16} />
            </button>
          </section>
        </div>
      </div>
    </>
  );
  const courses = (
    <>
      <Heading
        title="课程中心"
        sub="11 个模块 · 133 个知识点，按知识目标选择实验、推演或决策练习。"
      />
      <div className="course-legend">
        {courseTypeOrder.map((type) => (
          <div className={`course-legend-item ${type}`} key={type}>
            <span>{courseTypeMeta[type].label}</span>
            <p>{courseTypeMeta[type].description}</p>
          </div>
        ))}
      </div>
      {chapters.map(({ c, items, desc }) => (
        <section key={c} className="card course">
          {chapterRow(c)}
          {c + 1 === Number(param) && (
            <div className="inset">
              <p>
                {desc} · {prior(c)}{" "}
                <button className="text" onClick={() => go("courses")}>
                  收起
                </button>
              </p>
              {items.map(lessonRow)}
            </div>
          )}
        </section>
      ))}
    </>
  );
  useEffect(() => {
    if (page === "courses" && param)
      document
        .querySelectorAll(".course")
        [+param - 1]?.scrollIntoView({ block: "start" });
  }, [hash]);
  function reader(l: Lesson) {
    const { c, id, title, why, q, a, b } = l,
      ch = chapters[c],
      idx = lessons.indexOf(l),
      type = courseTypeFor(id),
      typeMeta = courseTypeMeta[type];
    const guide = guides[id];
    const fromLabel = returnTo.startsWith("path")
      ? "学习路线"
      : returnTo.startsWith("jobs/mock")
        ? "面试复盘"
        : returnTo === "me/review"
          ? "错题本"
          : returnTo === "me/due"
            ? "今日复习"
            : returnTo === "changelog"
              ? "更新日志"
              : "";
    const selfTest = questions(l);
    const answered = selfTest.filter((q) => s.answers[q.key]);
    const mistakes = answered.filter((q) => s.answers[q.key] !== q.a);
    const firstReview = answered
      .map((q) => s.review[q.key]?.due)
      .filter(Boolean)
      .sort()[0];
    const finished = ch.items.filter(done).length;
    return (
      <>
        <div className="actions lesson-back">
          {fromLabel && (
            <button className="text" onClick={() => go(returnTo)}>
              <ChevronLeft size={16} />
              返回{fromLabel}
            </button>
          )}
          <button className="text" onClick={() => go("courses/" + (c + 1))}>
            {!fromLabel && <ChevronLeft size={16} />}
            {ch.name}
          </button>
        </div>
        <div className="reader">
          <aside className="card index">
            <h3>第 {fmt(c + 1)} 章</h3>
            {ch.items.map((x) => (
              <button
                className={x === l ? "chosen" : ""}
                key={x.id}
                onClick={() => go(link(x))}
              >
                {done(x) ? "✓" : x.id}　{x.title}
              </button>
            ))}
          </aside>
          <article className="card pad">
            <div className="row">
              <div className="reader-meta">
                <span className={`course-kind ${type}`}>{typeMeta.label}</span>
                <span className="tag">
                  {prior(c)} · {id}
                </span>
              </div>
              <button className="text" onClick={() => flip("stars", id)}>
                <Bookmark
                  size={17}
                  fill={s.stars.includes(id) ? "currentColor" : "none"}
                />
                {s.stars.includes(id) ? "已收藏" : "收藏"}
              </button>
            </div>
            <h1>{title}</h1>
            <div className={`course-brief ${type}`}>
              <b>本节学习方式 · {typeMeta.label}</b>
              <p>{typeMeta.description}</p>
              <small>完成标准 · {typeMeta.outcome}</small>
            </div>
            {guide ? (
              <GuideBody
                g={guide}
                lesson={l}
                draftPrefix={"lesson/" + id}
                drafts={s.drafts}
                saveDraft={saveDraft}
              />
            ) : (
              <>
                <p className="lead">
                  本节目标 · 能独立判断以下场景，并说明依据。
                </p>
                <blockquote>{q}</blockquote>
                <h2 id="principle">判断依据</h2>
                <p>{why}</p>
                {deep[id]?.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                {guideState.id === id && guideState.error ? (
                  <p role="alert">{guideState.error}</p>
                ) : (
                  <p className="muted">正在加载本节详课…</p>
                )}
              </>
            )}
            <h2 id="exercise">课后自测</h2>
            {quiz(l)}
            <h2 id="interview">面试参考</h2>
            <InterviewReference
              lesson={l}
              guide={guide}
              draft={s.drafts[`lesson/${id}:interview`]}
              onDraft={(change) => saveDraft(`lesson/${id}:interview`, change)}
            />
            <details>
              <summary>常见误区</summary>
              <p>{b}</p>
            </details>
            <h2 id="try">{typeMeta.taskLabel}</h2>
            <p>{taskList[idx]}</p>
            {guide && <More g={guide} />}
            {type === "lab" ? (
              <>
                <p className="muted">
                  把输入、预期、实际结果和判断依据写进笔记。以下为本章配套实验。
                </p>
                <div className="actions">
                  {labsForChapter(c).map((i) => (
                    <button
                      key={i}
                      className="soft"
                      onClick={() => go("labs/" + i)}
                    >
                      {i < labs.length ? labs[i][0] : scripts[c][0]}
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <p className="muted">
                {type === "decision"
                  ? "把判断前提、支持证据、未确认项和复盘结论写进笔记。"
                  : "把参与对象、状态变化、关键依据和失败信号写进笔记。"}
              </p>
            )}
            {!guide && (
              <div className="references">
                延伸阅读　
                {chapterToolIds[c].map((id) => {
                  const tool = toolMap.get(id);
                  return tool ? (
                    <a
                      key={id}
                      href={tool.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {tool.name} ↗　
                    </a>
                  ) : null;
                })}
              </div>
            )}
            <h2 id="note">学习笔记</h2>
            <textarea
              aria-label="学习笔记"
              value={s.notes[id] || ""}
              onChange={(e) =>
                change({ notes: { ...s.notes, [id]: e.target.value } })
              }
              placeholder="写下判断依据、验证步骤或还没想通的问题，自动保存在本机…"
            />
            <section className="lesson-result" aria-label="本节学习小结">
              <div role="status">
                <b>
                  {done(l)
                    ? finished === ch.items.length
                      ? "本章已全部掌握"
                      : "本节已标记掌握"
                    : "本节学习小结"}
                </b>
                <span>
                  本章掌握 {finished} / {ch.items.length}
                </span>
              </div>
              <Bar value={rate(ch.items)} />
              <p>
                自测答对 {answered.length - mistakes.length} / {selfTest.length}{" "}
                题{mistakes.length > 0 && " · 答错 " + mistakes.length + " 题"}
                {answered.length < selfTest.length &&
                  " · 还有 " + (selfTest.length - answered.length) + " 题未答"}
              </p>
              <div className="actions">
                {answered.length < selfTest.length && (
                  <button
                    className="text"
                    onClick={() =>
                      document
                        .querySelector<HTMLButtonElement>(
                          "article .question > button:enabled",
                        )
                        ?.focus()
                    }
                  >
                    继续自测
                  </button>
                )}
                {!!mistakes.length && (
                  <button className="text" onClick={() => go("me/review")}>
                    去订正错题
                  </button>
                )}
                {firstReview && (
                  <button className="text" onClick={() => go("me/due")}>
                    {firstReview <= today
                      ? "今天有题待复习"
                      : "下次复习 · " + firstReview}
                  </button>
                )}
              </div>
              {done(l) && (
                <div className="lesson-continue">
                  <button className="primary" onClick={() => go(nextPath)}>
                    {next
                      ? (last ? "继续上次课程" : "按路线学习") +
                        " · " +
                        next.id +
                        " " +
                        next.title
                      : nextLabel}
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </section>
            <div className="actions foot">
              <button
                disabled={!idx}
                onClick={() => go(link(lessons[idx - 1]))}
              >
                上一节
              </button>
              <button
                className={done(l) ? "soft" : "primary"}
                onClick={() => flip("done", id)}
              >
                <Check size={16} />
                {done(l) ? "已掌握 · 撤销" : "标记掌握"}
              </button>
              <button
                disabled={idx === lessons.length - 1}
                onClick={() => go(link(lessons[idx + 1]))}
              >
                下一节
              </button>
            </div>
          </article>
          <aside className="outline">
            <h3>本节目录</h3>
            <Contents rich={!!guide} type={type} />
          </aside>
        </div>
      </>
    );
  }
  const path = (
    <>
      <Heading
        title="个性化学习路线"
        sub="可以直接按路线学习，也可以先做诊断，找出需要补习的章节。"
      />
      <PlanPanel
        start={next && continueButton}
        plan={s.plan}
        role={s.role}
        adaptive={adaptive}
        setPlan={(plan) => change({ plan })}
      />
      {!adaptive.weeks.length && (
        <section className="card pad">
          <h2>
            {adaptive.skippedByDiagnostic
              ? "路线内暂无待学课程"
              : "全部课程已掌握"}
          </h2>
          <p>
            {adaptive.skippedByDiagnostic
              ? "已跳过 " +
                adaptive.skippedByDiagnostic +
                " 节，取消上方勾选即可恢复。跳过的课不计入掌握进度。"
              : "可以前往综合项目检验掌握情况。"}
          </p>
          <button className="primary" onClick={() => go("labs/projects")}>
            前往综合项目
          </button>
        </section>
      )}
      {adaptive.weeks.map((item, i) => (
        <details
          className="card week"
          key={i}
          open={String(i + 1) === param || (!param && week === i + 1)}
        >
          <summary>
            第 {fmt(i + 1)} 周　{item.title}{" "}
            <small>
              {Math.round(item.minutes / 6) / 10} 小时 · 待学{" "}
              {item.lessons.length} 节
            </small>
          </summary>
          <p className="week-date">
            {item.startDate} 至 {item.endDate}
          </p>
          {item.lessons.map(lessonRow)}
          <button
            className="text"
            onClick={() =>
              go(
                i === adaptive.weeks.length - 1
                  ? "labs/projects"
                  : "labs/" + item.lessons[0].c,
              )
            }
          >
            {i === adaptive.weeks.length - 1
              ? "提交阶段自评 · 综合项目"
              : "阶段练习 · " + labs[item.lessons[0].c][0]}{" "}
            →
          </button>
        </details>
      ))}
    </>
  );
  const progress = (
    <>
      <Heading
        title="我的学习"
        sub="进度来自已标记掌握的课程，正确率按每题最近一次作答计算。"
      />
      {stats}
      <Tabs
        items={[
          "最近学习",
          "收藏",
          "笔记",
          "今日复习 · " + dueQuestions.length,
          "错题本 · " + wrong.length,
          "数据备份",
        ]}
        values={["", "stars", "notes", "due", "review", "backup"]}
        base="me"
        active={param}
      />
      <section className="card pad">
        {param === "backup" ? (
          <Backup s={s} set={set} recover={() => setStorageIssue(undefined)} />
        ) : param === "due" ? (
          <>
            <h2>今日复习 · {dueQuestions.length} 道</h2>
            <p>
              答对后按 1、3、7、14、30、60
              天逐步延长复习间隔，答错会在次日重新出现。
            </p>
            <DailyReview list={dueQuestions} s={s} answer={answerQuestion} />
            {!!upcoming.length && (
              <p className="review-date">
                {reviewHint}
                {upcoming[0] === addDays(today, 1) && " · " + upcoming[0]}
              </p>
            )}
            <div className="actions">
              {!!wrong.length && (
                <button className="text" onClick={() => go("me/review")}>
                  订正 {wrong.length} 道错题
                </button>
              )}
              {continueButton}
            </div>
          </>
        ) : param === "review" ? (
          <>
            <h2>
              已作答 {attempts} / {bank.length}
            </h2>
            <p role="status">
              {correction}
              {correction && "。"}
              {!wrong.length && "暂无错题。"}
              {!wrong.length && !dueQuestions.length && reviewHint}
            </p>
            {!!dueQuestions.length && (
              <button className="text" onClick={() => go("me/due")}>
                还有 {dueQuestions.length} 道到期题待复习
              </button>
            )}
            {!wrong.length && continueButton}
            {lessons
              .filter((l) => wrong.some((w) => w.l === l))
              .sort(
                (a, b) =>
                  Number(returnTo === link(b)) - Number(returnTo === link(a)),
              )
              .map((l) => (
                <div key={l.id}>
                  {lessonRow(l)}
                  {quiz(l, true)}
                </div>
              ))}
          </>
        ) : (
          <>
            {(param === "stars"
              ? s.stars
              : param === "notes"
                ? Object.keys(s.notes).filter((k) => s.notes[k])
                : s.read
            ).map((id) => (
              <div key={id}>
                {lessonRow(lessons.find((l) => l.id === id)!)}
                {param === "notes" && <p className="note">{s.notes[id]}</p>}
              </div>
            ))}
            {continueButton}
          </>
        )}
      </section>
    </>
  );
  const jobs = (
    <>
      <Heading
        title="求职与面试"
        sub="按目标岗位找出学习缺口，用实际案例练习表达。"
      />
      <Tabs
        items={["岗位匹配", "面试题库", "模拟面试", "招聘样本", "简历指导"]}
        values={["", "bank", "mock", "sample", "cv"]}
        base="jobs"
        active={param}
      />
      {param === "bank" || param === "mock" ? (
        <Interview
          key={param}
          mock={param === "mock"}
          historyIndex={
            s.mock.history[Number(hash.split("/")[2])]
              ? Number(hash.split("/")[2])
              : 0
          }
          s={s}
          setMock={(mock) => change({ mock })}
        />
      ) : param === "sample" ? (
        <Samples />
      ) : param === "cv" ? (
        <section className="card pad">
          <h2>用证据写项目经历</h2>
          <p>
            先写业务风险，再给出你负责的范围、验证方法、结果和限制。只使用自己实测的数据，学习项目注明模拟环境。
          </p>
          {projects.map((p, i) => (
            <div key={i}>
              <h3>{p[0]}</h3>
              <p>
                {
                  [
                    "基于 [样本数] 条分层样本，完成 [两个版本] 的配对评测，定位 [数量] 条回退。说明裁判与人工分歧如何处理。",
                    "对比 [两种切片策略] 的 Recall@5 和引用支持率，追踪 [一个案例] 从初检到生成的证据变化。",
                    "用模拟账本回放 [场景数] 个流程，发现 [问题]，通过 [独立断言] 验证修复，并报告任务完成率。",
                  ][i]
                }
              </p>
            </div>
          ))}
        </section>
      ) : (
        <section className="card pad">
          <div className="row">
            <h2>学习匹配度 {Math.round(match)}%</h2>
            {selector}
          </div>
          <p>
            按各章掌握率 ×
            学习权重求和。权重为课程建议，不预测录用概率。以下按剩余权重从大到小推荐。
          </p>
          {[...chapters]
            .sort(
              (a, b) =>
                weights[s.role][b.c] * (100 - rate(b.items)) -
                weights[s.role][a.c] * (100 - rate(a.items)),
            )
            .map((ch) => (
              <button
                className="lessonrow"
                key={ch.c}
                onClick={() =>
                  go(link(ch.items.find((l) => !done(l)) || ch.items[0]))
                }
              >
                <span className="grow">{ch.name}</span>
                <small>
                  权重 {weights[s.role][ch.c]}% · 已学 {rate(ch.items)}%
                </small>
                <ChevronRight size={16} />
              </button>
            ))}
        </section>
      )}
    </>
  );
  const content =
    page === "courses" ? (
      courses
    ) : page === "lesson" && current ? (
      reader(current)
    ) : page === "labs" ? (
      <Labs key={param} s={s} flip={flip} param={param} saveDraft={saveDraft} />
    ) : page === "path" ? (
      path
    ) : page === "me" ? (
      progress
    ) : page === "jobs" ? (
      jobs
    ) : page === "tools" ? (
      <ToolsPage />
    ) : page === "changelog" ? (
      <UpdatesPage />
    ) : page === "tree" ? (
      <Tree s={s} rate={rate} next={next} selector={selector} />
    ) : (
      home
    );
  return (
    <div className={"app " + (menu ? "toggled" : "")}>
      <button
        className="skip-link"
        onClick={() => document.getElementById("main")?.focus()}
      >
        跳到主要内容
      </button>
      {menu && <div className="scrim mobile" onClick={() => toggle(false)} />}
      <aside className="side">
        <button className="brand" onClick={() => go("home")}>
          <img src="./logo.svg" width="36" alt="" />
          <span className="brand-copy">
            <strong>AI Tester</strong>
          </span>
        </button>
        <nav>
          {nav.map((t, i) => {
            const I = ni[i];
            return (
              <React.Fragment key={t}>
                {[0, 5].includes(i) && (
                  <label>{i ? "资源与成长" : "学习空间"}</label>
                )}
                <button
                  className={section === i ? "chosen" : ""}
                  aria-current={section === i ? "page" : undefined}
                  onClick={() => {
                    go(routes[i]);
                    toggle(false);
                  }}
                >
                  <I size={19} />
                  {t}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
        <button className="sidebottom" onClick={() => go("path")}>
          <div className="row">
            <b>学习进度</b>
            <strong>{rate(lessons)}%</strong>
          </div>
          <Bar value={rate(lessons)} />
          <small>已掌握 {s.done.length} / 133 个知识点</small>
        </button>
      </aside>
      <div className="workspace">
        <header>
          <button
            aria-label="切换导航"
            title="切换导航"
            onClick={() => toggle(!menu)}
          >
            <PanelLeft size={20} />
          </button>
          <span className="divider" />
          <b>{nav[section]}</b>
          <button
            className="search"
            onClick={() => {
              filter("");
              open(true);
            }}
          >
            <Search size={17} />
            <span>搜索课程、知识点...</span>
            <kbd>⌘ K</kbd>
          </button>
          <button
            aria-label="切换主题"
            title="切换主题"
            onClick={() => change({ dark: !s.dark })}
          >
            {s.dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            className="avatar"
            aria-label="我的学习"
            title="我的学习"
            onClick={() => go("me")}
          >
            <img src="./avatar.svg" alt="" />
          </button>
        </header>
        <main id="main" tabIndex={-1} data-route={hash} key={hash}>
          {error && <p role="alert">{error}</p>}
          {storageIssue ? (
            <StorageAlert
              issue={storageIssue}
              onReset={() => {
                localStorage.removeItem(storageIssue.source);
                set(blankStore());
                setStorageIssue(undefined);
                warn("");
              }}
            />
          ) : (
            content
          )}
        </main>
      </div>
      {search && (
        <div className="scrim" onClick={() => open(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-label="搜索课程"
            className="card dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row">
              <Search size={20} />
              <input
                autoFocus
                aria-label="搜索课程关键词"
                placeholder="输入关键词，例如 召回率"
                value={query}
                onChange={(e) => filter(e.target.value)}
              />
              <button aria-label="关闭搜索" onClick={() => open(false)}>
                <X size={20} />
              </button>
            </div>
            {(() => {
              const found = lessons.filter((l) =>
                [
                  chapters[l.c].name,
                  l.title,
                  l.q,
                  l.a,
                  l.b,
                  l.why,
                  deep[l.id],
                  searchIndex[l.id],
                  taskList[lessons.indexOf(l)],
                ]
                  .join("")
                  .toLowerCase()
                  .includes(query.trim().toLowerCase()),
              );
              return (
                <div onClick={() => open(false)}>
                  {searchIndexState === "loading" && (
                    <p className="muted">
                      正在载入详课全文，基础课程结果可先查看…
                    </p>
                  )}
                  {searchIndexState === "error" && (
                    <p role="alert">
                      详课全文暂时载入失败，当前结果只包含基础课程信息。
                    </p>
                  )}
                  {found.length ? (
                    found.map(lessonRow)
                  ) : (
                    <p>没有匹配的知识点，试试其他关键词。</p>
                  )}
                </div>
              );
            })()}
          </section>
        </div>
      )}
    </div>
  );
}
function Tabs({
  items,
  base,
  values,
  active = "",
}: {
  items: string[];
  base: string;
  values: string[];
  active?: string;
}) {
  return (
    <div className="tabs">
      {items.map((t, i) => (
        <button
          key={i}
          className={active === values[i] ? "chosen" : ""}
          onClick={() => go(base + (i ? "/" + values[i] : ""))}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
function StorageAlert({
  issue,
  onReset,
}: {
  issue: StorageIssue;
  onReset: () => void;
}) {
  const downloadRaw = () => {
    const a = document.createElement("a");
    a.download =
      "AI-Tester-recovery-" +
      new Date().toISOString().replace(/[:.]/g, "-") +
      ".json";
    a.href = URL.createObjectURL(
      new Blob([issue.raw], { type: "application/json" }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  return (
    <section className="card pad storage-alert" role="alert">
      <ShieldAlert size={34} />
      <h1>学习记录已保护</h1>
      <p>{issue.message}</p>
      <p>
        请先下载原始记录保存。之后可以重置为空白记录，再从“我的学习 →
        数据备份”导入之前的有效备份。
      </p>
      <div className="actions">
        <button className="primary" onClick={downloadRaw}>
          <Download size={16} />
          下载原始记录
        </button>
        <button
          className="soft danger"
          onClick={() => {
            if (
              confirm(
                "已下载原始记录吗？确认后将移除当前异常数据并以空白记录启动。",
              )
            )
              onReset();
          }}
        >
          重置为空白记录
        </button>
      </div>
    </section>
  );
}

function PlanPanel({
  start,
  plan,
  role,
  adaptive,
  setPlan,
}: {
  start?: React.ReactNode;
  plan: StudyPlan;
  role: number;
  adaptive: AdaptivePlan;
  setPlan: (plan: StudyPlan) => void;
}) {
  const [showDiagnostic, setShowDiagnostic] = useState(!plan.useDiagnostic);
  const diagnosis = diagnosticResult(plan);
  const resultRef = useRef<HTMLDivElement>(null);
  const skipped =
    plan.skippedChapters ??
    (plan.useDiagnostic ? diagnosis.correct.map((q) => q.l.c) : []);
  const missed = diagnosis.answered.filter(
    (q) => !diagnosis.correct.includes(q),
  );
  const planningBase =
    plan.startDate > localDate() ? plan.startDate : localDate();
  const presets: Record<
    Exclude<PlanBaseline, "">,
    { days: number; hours: number; label: string }
  > = {
    new: { days: 83, hours: 7, label: "零基础起步" },
    some: { days: 55, hours: 7, label: "已有部分基础" },
    experienced: { days: 41, hours: 8, label: "经验较多" },
  };
  const setBaseline = (baseline: PlanBaseline) => {
    if (!baseline) return setPlan({ ...plan, baseline });
    const preset = presets[baseline];
    setPlan({
      ...plan,
      baseline,
      weeklyHours: preset.hours,
      targetDate: addDays(planningBase, preset.days),
    });
  };
  return (
    <>
      <section className="card pad plan-panel">
        <div className="row">
          <div>
            <h2>路线设置</h2>
            {start}
            <p>
              当前目标：{roles[role]}
              。每次进入本站都会从尚未掌握的内容重新排期。
            </p>
          </div>
          <span className="tag">
            剩余 {Math.round((adaptive.totalMinutes / 60) * 10) / 10} 小时
          </span>
        </div>
        <div className="plan-controls">
          <label>
            开始日期
            <input
              type="date"
              value={plan.startDate}
              onChange={(event) => {
                const startDate = event.target.value;
                if (!startDate) return;
                setPlan({
                  ...plan,
                  startDate,
                  targetDate:
                    plan.targetDate < startDate
                      ? addDays(startDate, 83)
                      : plan.targetDate,
                });
              }}
            />
          </label>
          <label>
            目标完成日期
            <input
              type="date"
              min={plan.startDate}
              value={plan.targetDate}
              onChange={(event) =>
                event.target.value &&
                setPlan({
                  ...plan,
                  targetDate: event.target.value,
                })
              }
            />
          </label>
          <label>
            每周投入
            <select
              aria-label="每周学习时间"
              value={plan.weeklyHours}
              onChange={(event) =>
                setPlan({
                  ...plan,
                  weeklyHours: Number(event.target.value),
                })
              }
            >
              {[3, 4, 5, 6, 7, 8, 10, 12, 15].map((hours) => (
                <option key={hours} value={hours}>
                  每周 {hours} 小时
                </option>
              ))}
            </select>
          </label>
          <label>
            基础情况
            <select
              aria-label="当前基础"
              value={plan.baseline}
              onChange={(event) =>
                setBaseline(event.target.value as PlanBaseline)
              }
            >
              <option value="">请选择</option>
              <option value="new">零基础起步</option>
              <option value="some">已有部分基础</option>
              <option value="experienced">经验较多</option>
            </select>
          </label>
        </div>
        <div className="plan-impact">
          <span>
            按当前设置预计用 <b>{adaptive.weeks.length}</b> 周
          </span>
          <span>
            预计完成：
            <b>
              {adaptive.weeks.length ? adaptive.finishDate : "暂无待学课程"}
            </b>
          </span>
          {!!adaptive.weeks.length && (
            <span className={adaptive.onTrack ? "yes" : "no"}>
              {adaptive.onTrack
                ? "可在目标日期内完成"
                : "预计超过目标日期，可增加每周投入或调整目标日期"}
            </span>
          )}
        </div>
        <p className="muted">
          已标记掌握的课程会自动跳过。每周内容按当前目标岗位的章节权重排序。
        </p>
      </section>

      <section className="card pad diagnostic-card">
        <div className="row">
          <div>
            <h2>初始能力诊断</h2>
            <p>
              每章 1
              题。答对后可自行选择跳过章节，保留手动设置的日期和每周投入。
            </p>
          </div>
          <button
            className="soft"
            onClick={() => setShowDiagnostic(!showDiagnostic)}
          >
            {showDiagnostic
              ? "收起诊断"
              : plan.useDiagnostic
                ? "修改诊断"
                : "开始诊断"}
          </button>
        </div>
        {plan.useDiagnostic && !showDiagnostic && (
          <div className="diagnostic-result" ref={resultRef} tabIndex={-1}>
            <b>
              答对 {diagnosis.correct.length} / {diagnosticQuestions.length} ·
              建议起点为
              {presets[baselineFromDiagnostic(diagnosis.correct.length)].label}
            </b>
            <p>
              {missed.length ? (
                <a href={"#" + link(missed[0].l)}>
                  建议补习 · {missed[0].l.id} {missed[0].l.title} →
                </a>
              ) : (
                "每章只抽查了一题。建议先选一节课，用练习检验掌握程度。"
              )}
            </p>
            {!!missed.length && (
              <details>
                <summary>查看 {missed.length} 道错题与解析</summary>
                {missed.map((q) => (
                  <div className="diagnosis-item" key={q.key}>
                    <b>{q.q}</b>
                    <p>
                      你的选择为「{plan.diagnostic[q.l.c]}」。推荐「{q.a}」。
                      {q.why}
                    </p>
                    <a href={"#" + link(q.l)}>
                      补习 {q.l.id} {q.l.title} →
                    </a>
                  </div>
                ))}
              </details>
            )}
            {!!diagnosis.correct.length && (
              <details open={skipped.length > 0}>
                <summary>
                  选择跳过的章节 · 已跳过 {adaptive.skippedByDiagnostic} 节
                </summary>
                <p>只勾选你已熟悉的章节。取消勾选即可恢复，跳过不算掌握。</p>
                <div className="skip-chapters">
                  {diagnosis.correct.map(({ l }) => (
                    <label key={l.c}>
                      <input
                        type="checkbox"
                        checked={skipped.includes(l.c)}
                        onChange={(e) =>
                          setPlan({
                            ...plan,
                            skippedChapters: e.target.checked
                              ? [...skipped, l.c]
                              : skipped.filter((c) => c !== l.c),
                          })
                        }
                      />
                      {chapters[l.c].name}
                    </label>
                  ))}
                </div>
                {!!skipped.length && (
                  <button
                    className="text"
                    onClick={() => setPlan({ ...plan, skippedChapters: [] })}
                  >
                    恢复全部章节
                  </button>
                )}
              </details>
            )}
            {start}
          </div>
        )}
        {showDiagnostic && (
          <div className="diagnostic-list">
            <span className="muted" role="status">
              已作答 {diagnosis.answered.length} / {diagnosticQuestions.length}
            </span>
            {diagnosticQuestions.map((question, index) => {
              const chapter = String(question.l.c);
              const selected = plan.diagnostic[chapter];
              return (
                <div className="diagnostic-question" key={question.key}>
                  <b>
                    {index + 1}. {question.q}
                  </b>
                  <div className="actions">
                    {((index * 7 + 3) % 11 < 5
                      ? [question.a, question.b]
                      : [question.b, question.a]
                    ).map((choice) => (
                      <button
                        key={choice}
                        aria-pressed={selected === choice}
                        className={selected === choice ? "soft chosen" : "soft"}
                        onClick={() =>
                          setPlan({
                            ...plan,
                            diagnostic: {
                              ...plan.diagnostic,
                              [chapter]: choice,
                            },
                            useDiagnostic: false,
                          })
                        }
                      >
                        {choice}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {diagnosis.answered.length < diagnosticQuestions.length && (
              <small>
                尚未回答第{" "}
                {diagnosticQuestions
                  .map((q, i) => (!plan.diagnostic[q.l.c] ? i + 1 : null))
                  .filter(Boolean)
                  .join("、")}{" "}
                题
              </small>
            )}
            <button
              className="primary"
              disabled={
                diagnosis.answered.length !== diagnosticQuestions.length
              }
              onClick={() => {
                setPlan({
                  ...plan,
                  useDiagnostic: true,
                  skippedChapters: skipped.filter((c) =>
                    diagnosis.correct.some((q) => q.l.c === c),
                  ),
                });
                setShowDiagnostic(false);
                requestAnimationFrame(() => {
                  resultRef.current?.focus({ preventScroll: true });
                  resultRef.current?.scrollIntoView({ block: "center" });
                });
              }}
            >
              应用诊断结果
            </button>
          </div>
        )}
      </section>
    </>
  );
}
function Radar({
  rate,
  role,
}: {
  rate: (g: Lesson[]) => number;
  role: number;
}) {
  const groups = [[3, 2], [5], [4], [6], [7, 8], [0, 1, 9, 10]];
  const pos = (i: number, r: number) => [
    170 + Math.sin((i * Math.PI) / 3) * r,
    125 - Math.cos((i * Math.PI) / 3) * r,
  ];
  const poly = (v: number[]) => v.map((r, i) => pos(i, r).join(",")).join(" ");
  const target = groups.map((g) =>
    Math.min(91, 43 + Math.max(...g.map((c) => weights[role][c])) * 2.4),
  );
  const actual = groups.map(
    (g) => rate(g.flatMap((i) => chapters[i].items)) * 0.91,
  );
  return (
    <>
      <svg
        viewBox="0 0 340 254"
        role="img"
        aria-label="六个维度的学习进度与目标参考"
      >
        {[5, 4, 3, 2, 1].map((i) => (
          <polygon
            key={i}
            points={poly(Array(6).fill(i * 18.2))}
            stroke="var(--line)"
            fill={i % 2 ? "var(--light)" : "var(--paper)"}
          />
        ))}
        {["大模型", "Agent", "RAG", "评测体系", "性能安全", "测试开发"].map(
          (t, i) => {
            const [x, y] = pos(i, 91),
              [a, b] = pos(i, i % 3 ? 114 : 112);
            return (
              <g key={t}>
                <path d={"M170 125L" + x + " " + y} stroke="var(--line)" />
                <text
                  x={a}
                  y={b + 5}
                  fontSize="13"
                  textAnchor={i % 3 === 0 ? "middle" : i < 3 ? "start" : "end"}
                  fill="var(--sub)"
                >
                  {t}
                </text>
              </g>
            );
          },
        )}
        {[target, actual].map((arr, j) => (
          <g key={j} stroke={j ? "#22b9a4" : "#8564fa"}>
            <polygon
              points={poly(arr)}
              fill={j ? "#15c9a532" : "#8667ff33"}
              strokeWidth="2"
              strokeDasharray={j ? "" : "5 3"}
            />
            {arr.map((v, i) => (
              <circle
                key={i}
                cx={pos(i, v)[0]}
                cy={pos(i, v)[1]}
                r="3"
                fill="var(--paper)"
                strokeWidth="2"
              >
                <title>{Math.round(v / 0.91)}%</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
      <div
        className="legend"
        title="当前掌握为分组完成率。岗位参考按该组最高学习权重估算，仅用于安排学习。"
      >
        <i />
        当前掌握
        <i />
        岗位参考
      </div>
    </>
  );
}
type QuizProps = {
  list: typeof bank;
  s: Store;
  answer: (k: string, v: string) => void;
};

function DailyReview({ list, s, answer }: QuizProps) {
  // Hold the submitted question while its due date moves out of today's list.
  const [submitted, setSubmitted] = useState<(typeof bank)[number]>();
  const current = submitted ?? list[0];
  if (!current)
    return (
      <p>
        今天没有到期题目。
        {!Object.keys(s.review).length && "完成课程自测后会自动安排复习。"}
      </p>
    );
  return (
    <div className="daily-review">
      <Quiz
        key={current.key}
        list={[current]}
        s={s}
        fresh={!submitted}
        answer={(key, value) => {
          setSubmitted(current);
          answer(key, value);
        }}
      />
      {submitted && (
        <div className="actions">
          <button className="primary" onClick={() => setSubmitted(undefined)}>
            {list.length ? "复习下一题" : "完成今日复习"}
          </button>
          <a href={"#" + link(current.l)}>
            回看 {current.l.id} {current.l.title} →
          </a>
        </div>
      )}
    </div>
  );
}

function Quiz({ list, s, answer, fresh }: QuizProps & { fresh?: boolean }) {
  const [retry, reset] = useState("");
  return (
    <>
      {list.map(({ q, a, b, key, why, l }, i) => {
        const val = fresh || retry === key ? "" : s.answers[key];
        return (
          <div className="question" key={key}>
            <b>
              {i + 1}. {q}
            </b>
            {((l.c * 3 + l.i * 7 + i) % 5 < 2 ? [a, b] : [b, a]).map((x) => (
              <button
                key={x}
                className={val === x ? (x === a ? "yes" : "no") : ""}
                disabled={!!val}
                onClick={() => {
                  reset("");
                  answer(key, x);
                }}
              >
                {x}
                {val === x && (x === a ? " ✓" : " ×")}
              </button>
            ))}
            {val && (
              <div role="status">
                <p>
                  {val === a ? "正确。" : "请复习。正确答案为「" + a + "」。"}
                  {why !== a && why}
                </p>
                <div className="actions">
                  {fresh === undefined && (
                    <button className="text" onClick={() => reset(key)}>
                      重新作答
                    </button>
                  )}
                  {s.review[key] && (
                    <small className="muted">
                      {s.review[key].due <= localDate()
                        ? "已到复习时间"
                        : "下次复习 · " + s.review[key].due}
                    </small>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}
function Labs({
  param,
  s,
  flip,
  saveDraft,
}: {
  param: string;
  s: Store;
  flip: (k: "practice" | "tasks", id: string) => void;
  saveDraft: (key: string, change: Partial<CodeDraft>) => void;
}) {
  const i = Number(param),
    py = i >= 13,
    j = i - 13,
    lab = labs[i];
  const [n, set] = useState<number>(lab?.[2] || 0);
  if (Number.isInteger(i) && i >= 0 && i < 24) {
    const result = demo(i, n);
    return (
      <>
        <button className="text back" onClick={() => go("labs")}>
          <ChevronLeft size={16} />
          全部实验
        </button>
        <section className="card pad">
          <span className="tag">
            {py ? "Python · 浏览器本地运行" : "交互演示 · 模拟数据"}
          </span>
          <h1>{py ? scripts[j][0] : lab[0]}</h1>
          {py ? (
            <>
              <p>{scripts[j][1]}</p>
              <PythonBox
                initial={scripts[j][2]}
                draft={s.drafts[`lab:${i}`]}
                onDraft={(change) => saveDraft(`lab:${i}`, change)}
              />
            </>
          ) : (
            <>
              <p>{result[0]}</p>
              <label>
                {lab[1]}　<b>{n}</b>
              </label>
              <input
                type="range"
                min={lab[3]}
                max={lab[4]}
                value={n}
                aria-label={lab[1]}
                onChange={(e) => set(+e.target.value)}
              />
              {i === 10 && (
                <svg width="230" height="110">
                  <rect width="100" height="100" fill="#8466eb88" />
                  <rect x={n * 10} width="100" height="100" fill="#17baa877" />
                </svg>
              )}
              <blockquote>
                <b>{result[1]}</b>
                <p>{result[2]}</p>
              </blockquote>
            </>
          )}
          <div className="actions">
            <button className="soft" onClick={() => flip("practice", param)}>
              <Check size={16} />
              {s.practice.includes(param) ? "已完成 · 撤销" : "标记实验完成"}
            </button>
            <button
              onClick={() => go("courses/" + ((py ? j : i > 10 ? 7 : i) + 1))}
            >
              回到相关课程
            </button>
          </div>
        </section>
      </>
    );
  }
  return (
    <>
      <Heading
        title="实战实验室"
        sub="调节参数、运行 Python 示例，或选择一个综合项目进行自测。"
      />
      <Tabs
        base="labs"
        items={["交互实验 · 13", "Python 练习 · 11", "综合项目 · 3"]}
        values={["", "python", "projects"]}
        active={param}
      />
      {param === "projects" ? (
        projects.map(([title, desc, ...steps], i) => (
          <section key={i} className="card pad project">
            <h2>{title}</h2>
            <p>{desc}</p>
            <a
              href={"./projects/" + ["compare", "rag", "agent"][i] + ".py"}
              download
            >
              下载 Python 起步脚本 ↓
            </a>
            <p>
              使用 Python 3 在本地运行，内含合成样本。按下面的清单扩充并自查。
            </p>
            {steps.map((t, j) => (
              <label key={j}>
                <input
                  type="checkbox"
                  checked={s.tasks.includes(i + "-" + j)}
                  onChange={() => flip("tasks", i + "-" + j)}
                />
                {t}
              </label>
            ))}
          </section>
        ))
      ) : (
        <div className="grid">
          {(param === "python" ? scripts : labs).map((l, k) => {
            const id = k + (param === "python" ? 13 : 0);
            return (
              <button
                className="card tile"
                key={k}
                onClick={() => go("labs/" + id)}
              >
                <div className="row">
                  <Badge c={k % 11} />
                  {s.practice.includes(String(id)) ? (
                    <Check />
                  ) : (
                    <ArrowUpRight size={18} />
                  )}
                </div>
                <h2>{l[0]}</h2>
                <p>{param === "python" ? l[1] : demo(k, labs[k][2])[0]}</p>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
function Interview({
  historyIndex,
  mock,
  s,
  setMock,
}: {
  historyIndex: number;
  mock: boolean;
  s: Store;
  setMock: (mock: Store["mock"]) => void;
}) {
  const [c, set] = useState(-1);
  const selectHistory = (index: number) =>
    go(index ? "jobs/mock/" + index : "jobs/mock");
  function startRound() {
    selectHistory(0);
    const pool = [...lessons];
    const selected = Array.from(
      { length: 5 },
      () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
    );
    const round: MockRound = {
      id:
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      startedAt: new Date().toISOString(),
      completedAt: "",
      index: 0,
      shown: false,
      items: selected.map((lesson) => ({
        lessonId: lesson.id,
        answer: "",
        rating: -1,
      })),
    };
    setMock({ ...s.mock, active: round });
  }

  if (mock) {
    const round = s.mock.active;
    const latest = s.mock.history[historyIndex] || s.mock.history[0];
    if (!round) {
      const score = latest
        ? latest.items.filter((item) => item.rating === 1).length
        : 0;
      const minutes = latest
        ? Math.max(
            1,
            Math.round(
              (new Date(latest.completedAt).getTime() -
                new Date(latest.startedAt).getTime()) /
                60000,
            ),
          )
        : 0;
      return (
        <section className="card pad mock-summary">
          {latest ? (
            <>
              <span className="tag">
                {historyIndex
                  ? "倒数第 " + (historyIndex + 1) + " 轮"
                  : "最近一轮"}{" "}
                · 已自动保存
              </span>
              <h2>自评掌握 {score} / 5</h2>
              <p>用时约 {minutes} 分钟。回答和自评已保存，可以展开逐题复盘。</p>
              {score < latest.items.length && (
                <div className="mock-followup">
                  <b>建议回看这 {latest.items.length - score} 节课</b>
                  <p>
                    根据本轮自评整理。回到课程做自测后，系统会安排间隔复习。
                  </p>
                  {latest.items
                    .filter((item) => item.rating === 0)
                    .map((item) => {
                      const l = lessons.find((l) => l.id === item.lessonId)!;
                      return (
                        <a key={l.id} href={"#" + link(l)}>
                          {l.id} {l.title}
                          <ArrowRight size={15} />
                        </a>
                      );
                    })}
                </div>
              )}
              <details open>
                <summary>查看本轮回答与参考答案</summary>
                {latest.items.map((item, index) => {
                  const lesson = lessons.find(
                    (entry) => entry.id === item.lessonId,
                  )!;
                  return (
                    <div className="mock-review" key={lesson.id}>
                      <b>
                        {index + 1}. {lesson.q}
                      </b>
                      <p>我的回答：{item.answer || "未填写"}</p>
                      <p>
                        参考：{lesson.a}。{lesson.why}
                      </p>
                      <span className={item.rating === 1 ? "yes" : "no"}>
                        {item.rating === 1 ? "已能解释" : "需要复习"}
                      </span>
                    </div>
                  );
                })}
              </details>
            </>
          ) : (
            <>
              <h2>开始一轮模拟面试</h2>
              <p>
                每轮随机抽取 5
                道课程场景题。回答、自评和进度会保存在当前浏览器，离开页面后仍可继续。
              </p>
            </>
          )}
          <button className="primary" onClick={startRound}>
            {latest ? "再练一轮" : "开始模拟面试"}
          </button>
          {s.mock.history.length > 1 && (
            <div className="mock-history">
              <p className="muted">
                已保存 {s.mock.history.length} 轮记录，可选择查看：
              </p>
              <div className="actions">
                {s.mock.history.map((item, index) => (
                  <button
                    key={item.id}
                    className={index === historyIndex ? "soft chosen" : "soft"}
                    onClick={() => selectHistory(index)}
                  >
                    {index === 0 ? "最近一轮" : `倒数第 ${index + 1} 轮`} ·{" "}
                    {item.items.filter((entry) => entry.rating === 1).length} /
                    5
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      );
    }

    const item = round.items[round.index];
    const lesson = lessons.find((entry) => entry.id === item.lessonId)!;
    const changeRound = (next: MockRound) =>
      setMock({ ...s.mock, active: next });
    return (
      <section className="card pad mock-round">
        <div className="row">
          <span className="tag">
            模拟面试 {round.index + 1} / {round.items.length}
          </span>
          <button
            className="text"
            onClick={() => {
              if (confirm("放弃当前轮次并重新抽题？已填写的回答会丢失。"))
                startRound();
            }}
          >
            重新抽题
          </button>
        </div>
        <h2>{lesson.q}</h2>
        <p className="muted">
          自动保存中 · 可以先用要点作答，再对照参考答案补充验证步骤和失败定位。
        </p>
        <textarea
          aria-label="模拟面试回答"
          value={item.answer}
          onChange={(event) => {
            const items = [...round.items];
            items[round.index] = { ...item, answer: event.target.value };
            changeRound({ ...round, items });
          }}
          placeholder="写下如何验证、预期现象、判断依据和失败后如何定位…"
        />
        {!round.shown ? (
          <button
            className="primary"
            onClick={() => changeRound({ ...round, shown: true })}
          >
            查看参考答案
          </button>
        ) : (
          <>
            <p>
              {lesson.a}。{lesson.why}
            </p>
            <div className="actions">
              {[
                { label: "需要复习", rating: 0 as const },
                { label: "已能解释", rating: 1 as const },
              ].map(({ label, rating }) => (
                <button
                  key={label}
                  className="soft"
                  onClick={() => {
                    const items = [...round.items];
                    items[round.index] = { ...item, rating };
                    if (round.index === round.items.length - 1) {
                      const completed: MockRound = {
                        ...round,
                        items,
                        completedAt: new Date().toISOString(),
                      };
                      setMock({
                        active: null,
                        history: [completed, ...s.mock.history].slice(0, 20),
                      });
                    } else
                      changeRound({
                        ...round,
                        items,
                        index: round.index + 1,
                        shown: false,
                      });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    );
  }
  return (
    <>
      <select
        aria-label="面试方向"
        value={c}
        onChange={(e) => set(+e.target.value)}
      >
        <option value={-1}>全部 133 道课程场景题</option>
        {chapters.map((ch) => (
          <option key={ch.c} value={ch.c}>
            {ch.name}
          </option>
        ))}
      </select>
      {lessons
        .filter((x) => c === -1 || c === x.c)
        .map((x) => (
          <details key={x.id} className="card week">
            <summary>{x.q}</summary>
            <p>
              {x.a}。{x.why}
            </p>
            <button className="text" onClick={() => go(link(x))}>
              查看课程 →
            </button>
          </details>
        ))}
    </>
  );
}
function Samples() {
  const rows = report
    .split("### 跨平台补充")[0]
    .split("\n")
    .filter((t) => t.startsWith("|["));
  return (
    <section className="card pad">
      <h2>2026-12-16 · 21 条活跃招聘样本</h2>
      <p>
        猎聘当前 21 条明确包含 AI
        工作的岗位。页面更新时间和在招状态会变化，权重已按本次样本复核。
      </p>
      {rows.map((t) => {
        const [, name, url] = t.match(/\[(.+?)\]\((.+?)\)/)!,
          [info, d] = t.split(")|")[1].split("|");
        return (
          <div key={url} className="question">
            <a href={url} target="_blank" rel="noreferrer">
              {name} ↗
            </a>
            <p>{info}</p>
            {d}
          </div>
        );
      })}
    </section>
  );
}
function Backup({
  s,
  set,
  recover,
}: {
  s: Store;
  set: (s: Store) => void;
  recover: () => void;
}) {
  const [msg, show] = useState("");
  return (
    <>
      <h2>本地学习记录</h2>
      <p>
        数据只保存在当前浏览器。清理站点数据或切换设备前，请先导出 JSON 文件。
        {s.backupAt
          ? ` 上次导出：${new Date(s.backupAt).toLocaleString("zh-CN")}。`
          : " 目前还没有导出过备份。"}
      </p>
      <div className="actions">
        <button
          className="soft"
          onClick={() => {
            const backup = {
              ...s,
              backupAt: new Date().toISOString(),
            };
            const a = document.createElement("a");
            a.download =
              "AI-Tester-" + new Date().toISOString().slice(0, 10) + ".json";
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(backup)], {
                type: "application/json",
              }),
            );
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 3000);
            set(backup);
            recover();
            show("备份已导出");
          }}
        >
          <Download size={16} />
          导出记录
        </button>
        <label className="soft">
          <Upload size={16} />
          导入备份
          <input
            type="file"
            accept=".json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const data = parseBackup(await f.text());
                if (
                  confirm(
                    [
                      "备份内容与当前记录对比：",
                      `已掌握：${s.done.length} → ${data.done.length}`,
                      `已作答：${Object.keys(s.answers).length} → ${Object.keys(data.answers).length}`,
                      `笔记：${Object.keys(s.notes).filter((id) => s.notes[id]).length} → ${Object.keys(data.notes).filter((id) => data.notes[id]).length}`,
                      `代码草稿：${Object.keys(s.drafts).length} → ${Object.keys(data.drafts).length}`,
                      `模拟面试：${s.mock.history.length} → ${data.mock.history.length} 轮`,
                      "确认用备份覆盖当前记录？",
                    ].join("\n"),
                  )
                ) {
                  set(data);
                  recover();
                  show("恢复成功");
                }
              } catch {
                show("备份格式不正确，未更改现有记录。");
              }
            }}
          />
        </label>
      </div>
      <p>{msg}</p>
    </>
  );
}
function Tree({
  s,
  rate,
  next,
  selector,
}: {
  s: Store;
  rate: (l: Lesson[]) => number;
  next?: Lesson;
  selector: React.ReactNode;
}) {
  const fit = () => Math.min(1, (window.innerWidth - 34) / 660);
  const [zoom, scale] = useState(fit),
    [p, priority] = useState(-1),
    [c, choose] = useState(next?.c ?? 0),
    [focus, target] = useState(false);
  const viewport = useRef<HTMLDivElement>(null),
    drag = useRef<number[]>([]);
  useEffect(() => {
    const v = viewport.current;
    if (v) v.scrollLeft = (660 * zoom - v.clientWidth) / 2;
  }, [zoom]);
  const coords = [
    [330, 36],
    [330, 133],
    [330, 230],
    [112, 330],
    [330, 330],
    [548, 330],
    [330, 430],
    [112, 530],
    [330, 530],
    [548, 530],
    [330, 630],
  ];
  const show = (i: number) =>
    (p === -1 || chapters[i].p === p) && (!focus || weights[s.role][i] >= 10);
  const ch = chapters[c];
  return (
    <>
      <Heading
        title="技能树"
        sub="拖动画布探索依赖，点击模块展开知识点。绿色代表已掌握，紫色标记下一课。"
      />
      <div className="actions controls">
        <select
          aria-label="优先级"
          value={p}
          onChange={(e) => priority(+e.target.value)}
        >
          {["全部优先级", "P0 核心", "P1 重点", "P2 进阶"].map((t, i) => (
            <option value={i - 1} key={t}>
              {t}
            </option>
          ))}
        </select>
        {selector}
        <label>
          <input
            type="checkbox"
            checked={focus}
            onChange={() => target(!focus)}
          />{" "}
          岗位重点 ≥10%
        </label>
        <button title="缩小" onClick={() => scale(Math.max(0.42, zoom - 0.1))}>
          <Minus size={18} />
        </button>
        {Math.round(zoom * 100)}%
        <button title="放大" onClick={() => scale(Math.min(1.6, zoom + 0.1))}>
          <Plus size={18} />
        </button>
        <button
          title="重置"
          onClick={() => {
            scale(fit());
            viewport.current?.scrollTo(0, 0);
            priority(-1);
            target(false);
          }}
        >
          <RotateCcw size={17} />
        </button>
      </div>
      <div className="mapgrid">
        <div
          className="canvas card"
          ref={viewport}
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest("button")) return;
            const v = e.currentTarget;
            drag.current = [e.clientX + v.scrollLeft, e.clientY + v.scrollTop];
            v.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (
              e.currentTarget.hasPointerCapture(e.pointerId) &&
              drag.current.length
            )
              e.currentTarget.scrollTo(
                drag.current[0] - e.clientX,
                drag.current[1] - e.clientY,
              );
          }}
          onPointerUp={() => (drag.current = [])}
        >
          <div
            style={{
              position: "relative",
              width: 660 * zoom,
              height: 690 * zoom,
              margin: "auto",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                transform: "scale(" + zoom + ")",
                transformOrigin: "0 0",
                position: "absolute",
              }}
            >
              <svg width="660" height="690">
                <path
                  d="M330 36V630 M330 280H112V380H548V280H330 M330 480H112V580H548V480H330"
                  stroke="#b5adde"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
              {coords.map(([x, y], i) => (
                <button
                  style={{
                    left: x,
                    top: y + (zoom < 0.6 ? 12 : 0),
                    fontSize: Math.max(14, 11.5 / zoom),
                    height: Math.max(66, 40 / zoom),
                  }}
                  className={
                    "node " +
                    (!show(i)
                      ? "dim "
                      : i === c
                        ? "chosen "
                        : rate(chapters[i].items) === 100
                          ? "yes "
                          : i === next?.c
                            ? "recommend "
                            : "")
                  }
                  key={i}
                  onClick={() => {
                    choose(i);
                    if (innerWidth <= 1000)
                      document
                        .querySelector(".mapgrid section")
                        ?.scrollIntoView({ block: "start" });
                  }}
                >
                  <b>
                    {zoom < 0.7
                      ? [
                          "软件测试",
                          "Python 自动化",
                          "大模型基础",
                          "大模型测试",
                          "RAG 测试",
                          "Agent 测试",
                          "AI 评测体系",
                          "性能测试",
                          "安全与合规",
                          "AI 辅助测试",
                          "高级方向",
                        ][i]
                      : chapters[i].name}
                  </b>
                  {zoom < 0.7 ? (
                    <small style={{ fontSize: 10 / zoom }}>
                      {prior(i)} · {rate(chapters[i].items)}%
                    </small>
                  ) : (
                    <small>
                      {prior(i)} · {rate(chapters[i].items)}% ·{" "}
                      {weights[s.role][i]}% 权重
                    </small>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
        <section className="card pad">
          <h2>{ch.name}</h2>
          <p>
            {ch.desc} · 岗位权重 {weights[s.role][c]}%
          </p>
          {ch.items.map((l) => (
            <button
              className="lessonrow"
              key={l.id}
              onClick={() => go(link(l))}
            >
              <span className="grow">{l.title}</span>
              <small>
                {s.done.includes(l.id)
                  ? "✓"
                  : bank.some((q) => q.l === l && s.answers[q.key] === q.b)
                    ? "待复习"
                    : next === l
                      ? "下一课"
                      : s.read.includes(l.id)
                        ? "学习中"
                        : l.id}
              </small>
            </button>
          ))}
        </section>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" });
