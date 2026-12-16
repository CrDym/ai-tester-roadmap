import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  Network,
  BookOpen,
  FlaskConical,
  Route,
  BriefcaseBusiness,
  Blocks,
  ChartNoAxesCombined,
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
  ExternalLink,
  Download,
  Upload,
  CircleCheck,
  ArrowUpRight,
  BookOpenCheck,
  ChartPie,
  CalendarDays,
} from "lucide-react";
import {
  chapters,
  lessons,
  Lesson,
  roles,
  weights,
  weeks,
  schedule,
  tools,
  projects,
} from "./data";
import { labs, demo, scripts, questions, bank } from "./practice";
import {
  loadAllGuides,
  loadGuide,
  type Guide,
} from "./foundations/model";
import { GuideBody, Contents, PythonBox, More } from "./foundations/Reader";
import { deep } from "./deep";
import report from "../AI测试工程师招聘与技能树.md?raw";
import tasks from "./tasks.txt?raw";
import "./style.css";
const taskList = tasks.trim().split("\n");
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
];
const fmt = (n: number) => String(n).padStart(2, "0");
const pc = (a: number, b: number) => (b ? Math.round((100 * a) / b) : 0);
const blank = {
  done: [] as string[],
  read: [] as string[],
  stars: [] as string[],
  practice: [] as string[],
  tasks: [] as string[],
  notes: {} as Record<string, string>,
  answers: {} as Record<string, string>,
  role: 0,
  dark: false,
};
type Store = typeof blank;
function validate(s: Store) {
  const ids = lessons.map((l) => l.id);
  for (const k of ["done", "read", "stars", "practice", "tasks"] as const) {
    const valid =
      k === "practice"
        ? Array.from({ length: 24 }, (_, i) => String(i))
        : k === "tasks"
          ? projects.flatMap((p, i) => p.slice(2).map((_, j) => i + "-" + j))
          : ids;
    if (
      !Array.isArray(s[k]) ||
      s[k].some((v) => !valid.includes(v)) ||
      new Set(s[k]).size !== s[k].length
    )
      throw Error();
  }
  if (
    !Number.isInteger(s.role) ||
    !roles[s.role] ||
    typeof s.dark !== "boolean" ||
    [s.answers, s.notes].some(
      (o) => !o || typeof o !== "object" || Array.isArray(o),
    ) ||
    Object.entries(s.notes).some(
      ([k, v]) => !ids.includes(k) || typeof v !== "string",
    ) ||
    Object.entries(s.answers).some(
      ([k, v]) => !bank.some((q) => q.key === k && [q.a, q.b].includes(v)),
    )
  )
    throw Error();
  return s;
}
const key = "tester-v1";
function read() {
  try {
    return validate(JSON.parse(localStorage.getItem(key) || ""));
  } catch {
    return blank;
  }
}
const go = (path: string) => {
  location.hash = path;
};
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
function App() {
  const [s, set] = useState(read),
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
    >("idle");
  const change = (v: Partial<Store>) => set((prev) => ({ ...prev, ...v }));
  const flip = (k: "done" | "stars" | "practice" | "tasks", id: string) =>
    change({
      [k]: s[k].includes(id) ? s[k].filter((x) => x !== id) : [...s[k], id],
    });
  const [page = "home", param] = hash.split("/"),
    current = lessons.find((l) => l.id === param);
  const section = page === "lesson" ? 2 : Math.max(0, routes.indexOf(page));
  const done = (l: Lesson) => s.done.includes(l.id),
    rate = (list: Lesson[]) => pc(list.filter(done).length, list.length);
  const last = s.read
    .map((id) => lessons.find((l) => l.id === id)!)
    .find((l) => !done(l));
  const next = last || schedule.flat().find((l) => !done(l)) || lessons[0];
  const wrong = bank.filter(
      (q) => s.answers[q.key] && s.answers[q.key] !== q.a,
    ),
    attempts = Object.keys(s.answers).length;
  const week = schedule.findIndex((g) => g.includes(next)) + 1;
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
    try {
      localStorage.setItem(key, JSON.stringify(s));
    } catch {
      warn("浏览器未能保存记录，请前往我的学习导出备份。");
    }
    document.documentElement.classList.toggle("dark", s.dark);
  }, [s]);
  useEffect(() => {
    const route = () => {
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
      change({ read: [current.id, ...s.read.filter((x) => x !== current.id)] });
  }, [hash]);
  const quiz = (l: Lesson, onlyWrong = false) => (
    <Quiz
      key={l.id}
      list={questions(l).filter(
        (q) => !onlyWrong || wrong.some((w) => w.key === q.key),
      )}
      s={s}
      answer={(k, v) => change({ answers: { ...s.answers, [k]: v } })}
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
            {["总体进度", "已学知识点", "完成实验", "测验正确率"][i]}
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
            <button className="primary" onClick={() => go(link(next))}>
              {s.done.length === 133
                ? "复习课程"
                : s.read.length
                  ? "继续学习"
                  : "开始学习"}
              <ArrowRight size={17} />
            </button>
            <button className="secondary" onClick={() => go("tree")}>
              <Network size={17} />
              查看技能树
            </button>
          </div>
        </div>
        <img src="./hero.svg" alt="坐在书本上挥手的学习机器人" />
      </div>
      {stats}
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
              <span className="tag">第 {week} / 12 周</span>
            </div>
            <button className="row" onClick={() => go("path/" + week)}>
              <CalendarDays size={19} />
              {weeks[week - 1]}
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
        sub="11 个模块 · 133 个知识点，按业务场景练习测试判断。"
      />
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
      idx = lessons.indexOf(l);
    const guide = guides[id];
    return (
      <>
        <button
          className="text back"
          onClick={() =>
            go(
              page === "courses" && Number(param) === c + 1
                ? "courses"
                : "courses/" + (c + 1),
            )
          }
        >
          <ChevronLeft size={16} />
          {ch.name}
        </button>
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
              <span className="tag">
                {prior(c)} · {id}
              </span>
              <button className="text" onClick={() => flip("stars", id)}>
                <Bookmark
                  size={17}
                  fill={s.stars.includes(id) ? "currentColor" : "none"}
                />
                {s.stars.includes(id) ? "已收藏" : "收藏"}
              </button>
            </div>
            <h1>{title}</h1>
            {guide ? (
              <GuideBody g={guide} />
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
            <details>
              <summary>面试参考与易错点</summary>
              <p>
                {a}。{why}
              </p>
              <p>常见误区 · {b}</p>
              {guide && (
                <>
                  <h3>追问 · {guide.follow[0]}</h3>
                  <p>{guide.follow[1]}</p>
                </>
              )}
            </details>
            <h2 id="try">动手验证</h2>
            <p>{taskList[idx]}</p>
            {guide && <More g={guide} />}
            <p className="muted">
              把输入、预期、实际结果和判断依据写进笔记。以下为本章配套实验。
            </p>
            <div className="actions">
              {[c, c + 13].map((i) => (
                <button
                  key={i}
                  className="soft"
                  onClick={() => go("labs/" + i)}
                >
                  {i < 13 ? labs[i][0] : scripts[c][0]}
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
            {!guide && (
              <div className="references">
                延伸阅读　
                {[
                  [0, 1],
                  [0, 1, 3],
                  [4, 5],
                  [9, 11],
                  [8, 4],
                  [5, 6],
                  [8, 9, 10],
                  [2],
                  [6, 10],
                  [1, 11],
                  [3, 7],
                ][c].map((i) => (
                  <a
                    key={i}
                    href={"https://" + tools[i][3]}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {tools[i][1]} ↗　
                  </a>
                ))}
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
            <div className="actions foot">
              <button
                disabled={!idx}
                onClick={() => go(link(lessons[idx - 1]))}
              >
                上一节
              </button>
              <button className="primary" onClick={() => flip("done", id)}>
                <Check size={16} />
                {done(l) ? "已掌握 · 撤销" : "标记掌握"}
              </button>
              <button
                disabled={idx === 132}
                onClick={() => go(link(lessons[idx + 1]))}
              >
                下一节
              </button>
            </div>
          </article>
          <aside className="outline">
            <h3>本节目录</h3>
            <Contents rich={!!guide} />
          </aside>
        </div>
      </>
    );
  }
  const path = (
    <>
      <Heading
        title="12 周学习路线"
        sub="每周按顺序完成课程和测验，最后用三个综合项目检验能力。"
      />
      {schedule.map((group, i) => (
        <details
          className="card week"
          key={i}
          open={String(i + 1) === param || (!param && week === i + 1)}
        >
          <summary>
            第 {fmt(i + 1)} 周　{weeks[i]} <small>{rate(group)}%</small>
          </summary>
          {group.map(lessonRow)}
          <button
            className="text"
            onClick={() =>
              go(i === 11 ? "labs/projects" : "labs/" + group[0].c)
            }
          >
            {i === 11
              ? "提交阶段自评 · 综合项目"
              : "阶段练习 · " + labs[group[0].c][0]}{" "}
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
          "错题本 · " + wrong.length,
          "数据备份",
        ]}
        values={["", "stars", "notes", "review", "backup"]}
        base="me"
        active={param}
      />
      <section className="card pad">
        {param === "backup" ? (
          <Backup s={s} set={set} />
        ) : param === "review" ? (
          <>
            <h2>
              已作答 {attempts} / {bank.length}
            </h2>
            {!wrong.length && <p>暂无错题。完成课程测验后，可在这里回练。</p>}
            {lessons
              .filter((l) => wrong.some((w) => w.l === l))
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
            <button className="text" onClick={() => go(link(next))}>
              前往学习 · {next.title} →
            </button>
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
        <Interview key={param} mock={param === "mock"} />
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
      <Labs key={param} s={s} flip={flip} param={param} />
    ) : page === "path" ? (
      path
    ) : page === "me" ? (
      progress
    ) : page === "jobs" ? (
      jobs
    ) : page === "tools" ? (
      <>
        <Heading
          title="工具导航"
          sub="精选官方文档与开源项目，外部资源需要联网。"
        />
        <div className="grid">
          {tools.map(([group, name, use, url]) => (
            <a
              key={name}
              className="card tile"
              href={"https://" + url}
              target="_blank"
              rel="noreferrer"
            >
              <div className="row">
                <span className="tag">{group}</span>
                <ExternalLink size={16} />
              </div>
              <h2>{name}</h2>
              <p>{use}</p>
            </a>
          ))}
        </div>
      </>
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
          AI Tester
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
            <img src="./hero.svg" alt="" />
          </button>
        </header>
        <main id="main" tabIndex={-1} data-route={hash} key={hash}>
          {error && <p role="alert">{error}</p>}
          {content}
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
function Quiz({
  list,
  s,
  answer,
}: {
  list: typeof bank;
  s: Store;
  answer: (k: string, v: string) => void;
}) {
  const [retry, reset] = useState("");
  return (
    <>
      {list.map(({ q, a, b, key, why, l }, i) => {
        const val = retry === key ? "" : s.answers[key];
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
              <div>
                <p>
                  {val === a ? "正确。" : "请复习。正确答案为「" + a + "」。"}
                  {why !== a && why}
                </p>
                <button className="text" onClick={() => reset(key)}>
                  重新作答
                </button>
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
}: {
  param: string;
  s: Store;
  flip: (k: "practice" | "tasks", id: string) => void;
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
              <PythonBox initial={scripts[j][2]} />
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
function Interview({ mock }: { mock: boolean }) {
  const [c, set] = useState(-1),
    [index, move] = useState(0),
    [shown, show] = useState(false),
    [score, mark] = useState(0);
  const [round, shuffle] = useState(() => questionsForRound());
  function questionsForRound() {
    const pool = [...lessons];
    return Array.from(
      { length: 5 },
      () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0],
    );
  }
  const l = round[index];
  if (mock)
    return (
      <section className="card pad">
        {l ? (
          <div key={index}>
            <span className="tag">模拟面试 {index + 1} / 5</span>
            <h2>{l.q}</h2>
            <textarea placeholder="先写下如何验证、预期现象和失败后如何定位…" />
            {!shown ? (
              <button className="primary" onClick={() => show(true)}>
                查看参考答案
              </button>
            ) : (
              <>
                <p>
                  {l.a}。{l.why}
                </p>
                <div className="actions">
                  {["需要复习", "已能解释"].map((t, i) => (
                    <button
                      key={t}
                      className="soft"
                      onClick={() => {
                        mark(score + i);
                        show(false);
                        move(index + 1);
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <h2>自评掌握 {score} / 5</h2>
            <button
              className="soft"
              onClick={() => {
                shuffle(questionsForRound());
                move(0);
                mark(0);
              }}
            >
              再练一轮
            </button>
          </>
        )}
      </section>
    );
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
        猎聘当前 21
        条明确包含 AI 工作的岗位。页面更新时间和在招状态会变化，权重已按本次样本复核。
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
function Backup({ s, set }: { s: Store; set: (s: Store) => void }) {
  const [msg, show] = useState("");
  return (
    <>
      <h2>本地学习记录</h2>
      <p>
        数据只保存在当前浏览器。清理站点数据或切换设备前，请先导出 JSON 文件。
      </p>
      <div className="actions">
        <button
          className="soft"
          onClick={() => {
            const a = document.createElement("a");
            a.download =
              "AI-Tester-" + new Date().toISOString().slice(0, 10) + ".json";
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(s)], { type: "application/json" }),
            );
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 3000);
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
                const data = validate(JSON.parse(await f.text()));
                if (
                  confirm(
                    "备份中有 " +
                      data.done.length +
                      " 个已掌握知识点。确认覆盖当前记录？",
                  )
                ) {
                  set(data);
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
  next: Lesson;
  selector: React.ReactNode;
}) {
  const fit = () => Math.min(1, (window.innerWidth - 34) / 660);
  const [zoom, scale] = useState(fit),
    [p, priority] = useState(-1),
    [c, choose] = useState(next.c),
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
                          : i === next.c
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
