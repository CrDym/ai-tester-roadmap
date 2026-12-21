import { useState, useEffect, useRef } from "react";
import { ArrowRight, Play, RotateCcw, ChevronRight } from "lucide-react";
import { lessons, type Lesson } from "../data";
import type { CodeDraft } from "../learning";
import type { Guide } from "./model";
import { courseTypeFor, courseTypeMeta, type CourseType } from "./courseTypes";
import { interviewFor } from "./interview";
import { diagramFor, type DiagramSpec } from "./diagrams";
import "./reader.css";

export function PythonBox({
  initial,
  expected,
  draft,
  onDraft,
}: {
  initial: string;
  expected?: string;
  draft?: CodeDraft;
  onDraft?: (change: Partial<CodeDraft>) => void;
}) {
  const [code, edit] = useState(draft?.code ?? initial),
    [out, output] = useState(draft?.output ?? ""),
    [busy, running] = useState(false);
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), []);
  function run() {
    const started = performance.now();
    running(true);
    output("正在加载本地 Python…");
    const w = new Worker("./runner.js");
    function end(msg: string, failed = false) {
      cleanup.current();
      output(msg);
      running(false);
      onDraft?.({
        code,
        output: msg,
        ranAt: new Date().toISOString(),
        durationMs: Math.round(performance.now() - started),
        passed: expected
          ? !failed && msg.trim() === expected.trim()
          : failed
            ? false
            : null,
      });
    }
    const timer = setTimeout(
      () => end("运行超过 25 秒，已停止。", true),
      25000,
    );
    cleanup.current = () => {
      clearTimeout(timer);
      w.terminate();
    };
    w.onmessage = (e) => end(String(e.data).slice(0, 12000).trimEnd());
    w.onerror = (e) => end(e.message || "运行失败，请检查本地资源。", true);
    w.postMessage(code);
  }
  return (
    <div className="runtime">
      <textarea
        aria-label="Python 代码"
        className="editor"
        spellCheck={false}
        rows={Math.min(18, initial.split("\n").length + 1)}
        readOnly={busy}
        value={code}
        onChange={(e) => {
          edit(e.target.value);
          output("");
          onDraft?.({
            code: e.target.value,
            output: "",
            ranAt: "",
            durationMs: 0,
            passed: null,
          });
        }}
      />
      <div className="actions">
        <button className="primary" disabled={busy} onClick={run}>
          <Play size={15} />
          运行代码
        </button>
        <button
          disabled={busy}
          onClick={() => {
            edit(initial);
            output("");
            onDraft?.({
              code: initial,
              output: "",
              ranAt: "",
              durationMs: 0,
              passed: null,
            });
          }}
        >
          <RotateCcw size={15} />
          还原示例
        </button>
      </div>
      <pre aria-live="polite">
        {out || "运行结果会显示在这里。请仅执行可信代码。"}
      </pre>
      {draft?.ranAt && (
        <p className="run-meta">
          上次运行 {new Date(draft.ranAt).toLocaleString("zh-CN")} ·{" "}
          {draft.durationMs} ms
          {draft.passed === true
            ? " · 与示例一致"
            : draft.passed === false
              ? " · 需要检查"
              : ""}
        </p>
      )}
      {expected && (
        <details open={!!out && !busy}>
          <summary>
            预期输出{" "}
            {out &&
              !busy &&
              (out === expected ? "· 与示例一致" : "· 与示例不同")}
          </summary>
          <pre>{expected}</pre>
        </details>
      )}
    </div>
  );
}

function ReasoningBox({
  guide,
  lesson,
  type,
  draft,
  onDraft,
}: {
  guide: Guide;
  lesson: Lesson;
  type: "simulation" | "decision";
  draft?: CodeDraft;
  onDraft: (change: Partial<CodeDraft>) => void;
}) {
  const [text, edit] = useState(draft?.code ?? "");
  const [shown, reveal] = useState(!!draft?.ranAt);
  const prompt =
    type === "simulation"
      ? `面对“${lesson.q}”，先预测最早出现变化或异常的环节，并说明你的依据。`
      : `面对“${lesson.q}”，先写出优先行动、最关键的依据，以及仍缺少的证据。`;
  const placeholder =
    type === "simulation"
      ? "我的预测：……\n判断依据：……\n可能出现的信号：……"
      : "优先行动：……\n关键依据：……\n仍需确认：……";
  function update(value: string) {
    edit(value);
    onDraft({ code: value, output: shown ? "已对照参考判断" : "" });
  }
  function compare() {
    reveal(true);
    onDraft({
      code: text,
      output: "已对照参考判断",
      ranAt: new Date().toISOString(),
    });
  }
  return (
    <div className="reasoning-box">
      <div className="reasoning-prompt">
        <b>先独立写下来</b>
        <p>{prompt}</p>
      </div>
      <textarea
        aria-label={
          type === "simulation" ? "预测与依据" : "行动、依据与缺失证据"
        }
        value={text}
        onChange={(event) => update(event.target.value)}
        placeholder={placeholder}
        rows={5}
      />
      <div className="actions">
        <button
          className="primary"
          type="button"
          disabled={!text.trim()}
          onClick={compare}
        >
          对照参考{type === "simulation" ? "推演" : "判断"}
        </button>
      </div>
      {shown && (
        <div className="reference-answer" aria-live="polite">
          <span>{type === "simulation" ? "参考推演" : "参考判断"}</span>
          <p>
            <b>推荐行动：</b>
            {lesson.a}
          </p>
          <p>{lesson.why}</p>
          <p>{guide.explain}</p>
          <small>
            对照检查：结论、关键依据和边界条件是否都已写明；还有哪些证据需要补充。
          </small>
        </div>
      )}
    </div>
  );
}

export function InterviewReference({
  lesson,
  guide,
  draft,
  onDraft,
}: {
  lesson: Lesson;
  guide?: Guide;
  draft?: CodeDraft;
  onDraft: (change: Partial<CodeDraft>) => void;
}) {
  const entry = interviewFor(lesson.id);
  const [text, edit] = useState(draft?.code ?? "");
  const [shown, reveal] = useState(!!draft?.ranAt);
  if (!entry) return null;
  function update(value: string) {
    edit(value);
    onDraft({ code: value, output: shown ? "已对照面试框架" : "" });
  }
  function compare() {
    reveal(true);
    onDraft({
      code: text,
      output: "已对照面试框架",
      ranAt: new Date().toISOString(),
    });
  }
  return (
    <div className="interview-box">
      <div className="interview-question">
        <div className="interview-label">
          <span>公开面试题</span>
          <em>{entry.relation}</em>
        </div>
        <h3>{entry.source.title}</h3>
        <a href={entry.source.url} target="_blank" rel="noreferrer">
          {entry.source.provider} · 查看题目 ↗
        </a>
      </div>
      <div className="interview-follow">
        <b>结合本节，面试官继续追问</b>
        <p>{lesson.q}</p>
      </div>
      <p className="interview-tip">
        先像真实面试一样口头作答，再写下结论、依据和边界。输入会自动保存在本机。
      </p>
      <textarea
        aria-label={`面试题作答：${lesson.title}`}
        value={text}
        onChange={(event) => update(event.target.value)}
        placeholder="我的结论：……&#10;关键依据：……&#10;测试怎么做：……"
        rows={6}
      />
      <div className="actions">
        <button
          className="primary"
          type="button"
          disabled={!text.trim()}
          onClick={compare}
        >
          对照回答框架
        </button>
        {text.trim() && !shown && <small>作答已自动保存</small>}
      </div>
      {shown && (
        <div className="reference-answer interview-answer" aria-live="polite">
          <span>面试官会想听到</span>
          <p>
            <b>公开题回答骨架</b>
          </p>
          <ol>
            {entry.source.outline.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <p>
            <b>本节场景参考</b>
          </p>
          <p>
            {lesson.a}。{lesson.why}
          </p>
          {guide && (
            <>
              <p>
                <b>继续追问 · {guide.follow[0]}</b>
              </p>
              <p>{guide.follow[1]}</p>
            </>
          )}
          <small>
            对照检查：是否有明确结论、机制或因果依据、验证办法与边界条件。缺失两项以上，建议合上答案再答一遍。
          </small>
        </div>
      )}
    </div>
  );
}

export function Contents({
  rich,
  type = "simulation",
}: {
  rich: boolean;
  type?: CourseType;
}) {
  const meta = courseTypeMeta[type];
  const toc = rich
    ? [
        ["principle", "场景与原理"],
        ["flow", meta.flowLabel],
        ...(meta.showCases
          ? [["cases", meta.casesLabel] as [string, string]]
          : []),
        ["practice", meta.practiceLabel],
        ["exercise", "课后自测"],
        ["interview", "面试参考"],
        ["try", meta.taskLabel],
        ["note", "学习笔记"],
      ]
    : [
        ["principle", "判断依据"],
        ["exercise", "课后自测"],
        ["interview", "面试参考"],
        ["try", "动手验证"],
        ["note", "学习笔记"],
      ];
  return (
    <>
      {toc.map(([id, name]) => (
        <button
          key={id}
          onClick={() =>
            document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
          }
        >
          {name}
        </button>
      ))}
    </>
  );
}

const diagramKinds: Record<DiagramSpec["kind"], string> = {
  state: "状态关系图",
  pipeline: "流程链路图",
  layers: "分层图",
  tree: "分支依赖图",
  compare: "对照图",
  parallel: "双路汇合图",
  budget: "预算分配图",
  chunks: "切片示意图",
  sequence: "时序图",
  weights: "权重示意图",
  matrix: "矩阵图",
  overlap: "集合交集图",
  curve: "变化曲线",
  trace: "调用瀑布图",
  loop: "循环与出口图",
  hub: "关联关系图",
  positions: "位置示意图",
};

function LessonDiagram({ spec }: { spec: DiagramSpec }) {
  let body;
  if (spec.kind === "state") {
    const rows = spec.rows.map((row) => (
      <div
        className={`state-row ${row.tone ?? "normal"}`}
        key={`${row.from}-${row.event}-${row.to}`}
      >
        <span className="state-pill" data-label="前置状态">
          {row.from}
        </span>
        <span className="event-pill" data-label="触发事件">
          <ArrowRight size={15} />
          {row.event}
        </span>
        <span className="state-pill target" data-label="结果状态">
          {row.to}
        </span>
        <span className="state-result" data-label="业务结果">
          {row.detail}
        </span>
      </div>
    ));
    body = (
      <>
        <div className="state-head" aria-hidden="true">
          <span>前置状态</span>
          <span>触发事件</span>
          <span>结果状态</span>
          <span>业务结果</span>
        </div>
        <div className="state-rows">{rows}</div>
      </>
    );
  } else if (spec.kind === "pipeline") {
    body = (
      <div className="stage-grid">
        {spec.steps.map((item, index) => (
          <div
            className={`stage-card ${item.tone ?? "normal"}`}
            key={item.label}
          >
            <span>0{index + 1}</span>
            <b>{item.label}</b>
            <p>{item.detail}</p>
            {index < spec.steps.length - 1 && <ArrowRight size={17} />}
          </div>
        ))}
      </div>
    );
  } else if (spec.kind === "layers") {
    body = (
      <div className="layer-stack">
        {spec.layers.map((item, index) => (
          <div
            className={`layer-item ${item.tone ?? "normal"}`}
            key={item.label}
            style={{ width: `${100 - index * 8}%` }}
          >
            <b>{item.label}</b>
            <span>{item.detail}</span>
          </div>
        ))}
      </div>
    );
  } else if (spec.kind === "tree") {
    body = (
      <div className="tree-diagram">
        <div className={`tree-root ${spec.root.tone ?? "normal"}`}>
          <b>{spec.root.label}</b>
          <span>{spec.root.detail}</span>
        </div>
        <div className="tree-connector" aria-hidden="true" />
        <div className="tree-branches">
          {spec.branches.map((branch) => (
            <div
              className={`tree-branch ${branch.tone ?? "normal"}`}
              key={branch.label}
            >
              <b>{branch.label}</b>
              <span>{branch.detail}</span>
              {branch.children?.map((child) => (
                <small key={child}>{child}</small>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  } else if (spec.kind === "compare") {
    body = (
      <div className="compare-diagram">
        <div className="compare-side">
          <b>{spec.left.label}</b>
          {spec.left.items.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <div className="compare-vs" aria-hidden="true">
          ⇄
        </div>
        <div className="compare-side accent">
          <b>{spec.right.label}</b>
          {spec.right.items.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
        <p className="compare-verdict">{spec.verdict}</p>
      </div>
    );
  } else if (spec.kind === "parallel") {
    body = (
      <div className="parallel-diagram">
        <div className="parallel-branches">
          {spec.branches.map((branch) => (
            <div className="parallel-branch" key={branch.label}>
              <b>{branch.label}</b>
              {branch.items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          ))}
        </div>
        <div className="merge-down" aria-hidden="true">
          ↓
        </div>
        <div className="parallel-merge">
          <b>{spec.merge.label}</b>
          <span>{spec.merge.detail}</span>
        </div>
      </div>
    );
  } else if (spec.kind === "budget") {
    body = (
      <>
        <div className="budget-bar" aria-label="提示预算构成">
          {spec.segments.map((segment) => (
            <span
              className={segment.tone ?? "normal"}
              key={segment.label}
              style={{ width: `${segment.amount}%` }}
            >
              {segment.amount}%
            </span>
          ))}
        </div>
        <div className="budget-list">
          {spec.segments.map((segment) => (
            <div className={segment.tone ?? "normal"} key={segment.label}>
              <b>{segment.label}</b>
              <span>{segment.detail}</span>
            </div>
          ))}
        </div>
      </>
    );
  } else if (spec.kind === "chunks") {
    body = (
      <div className="chunks-diagram">
        <div className="chunk-track">
          {spec.chunks.map((chunk, index) => (
            <span
              className={`chunk-block ${chunk.overlap ? "overlap" : ""}`}
              key={chunk.label}
            >
              片段 {index + 1}
            </span>
          ))}
        </div>
        <div className="chunk-list">
          {spec.chunks.map((chunk, index) => (
            <div key={chunk.label}>
              <b>
                0{index + 1} · {chunk.label}
              </b>
              <span>{chunk.detail}</span>
            </div>
          ))}
        </div>
      </div>
    );
  } else if (spec.kind === "sequence") {
    body = (
      <div className="sequence-diagram">
        <div
          className="sequence-actors"
          style={{ gridTemplateColumns: `repeat(${spec.actors.length}, 1fr)` }}
        >
          {spec.actors.map((actor) => (
            <b key={actor}>{actor}</b>
          ))}
        </div>
        <div className="sequence-messages">
          {spec.messages.map((message, index) => (
            <div
              className={`sequence-message ${message.tone ?? "normal"}`}
              key={`${message.from}-${message.label}-${index}`}
            >
              <span>{message.from}</span>
              <span className="sequence-arrow">
                {message.from === message.to ? "↻" : "→"} {message.label}
              </span>
              <span>{message.to}</span>
              <small>{message.detail}</small>
            </div>
          ))}
        </div>
      </div>
    );
  } else if (spec.kind === "weights") {
    body = (
      <div className="weights-diagram">
        <div className="weight-tokens">
          {spec.tokens.map((token) => (
            <div className={token.focus ? "focus" : ""} key={token.label}>
              <b>{token.label}</b>
              <span>
                <i style={{ width: `${token.weight}%` }} />
              </span>
              <small>{token.weight}%</small>
            </div>
          ))}
        </div>
        <p className="weight-caption">
          当前词 <b>后者</b> 对各位置的关注权重
        </p>
      </div>
    );
  } else if (spec.kind === "matrix") {
    body = (
      <div className="matrix-wrap">
        <table className="coverage-matrix">
          <thead>
            <tr>
              <th>{spec.rowHeader ?? "需求条件"}</th>
              {spec.columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {spec.rows.map((row, rowIndex) => (
              <tr key={row}>
                <th>{row}</th>
                {spec.cells
                  ? spec.cells[rowIndex].map((cell, columnIndex) => (
                      <td
                        className={cell.tone ?? "normal"}
                        key={spec.columns[columnIndex]}
                      >
                        {cell.text}
                      </td>
                    ))
                  : spec.marks?.[rowIndex].map((mark, columnIndex) => (
                      <td
                        className={mark ? "covered" : "empty"}
                        key={spec.columns[columnIndex]}
                      >
                        {mark ? "●" : "○"}
                      </td>
                    ))}
              </tr>
            ))}
          </tbody>
        </table>
        {spec.legend && (
          <div className="matrix-legend">
            {spec.legend.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        )}
      </div>
    );
  } else if (spec.kind === "overlap") {
    body = (
      <div className="overlap-diagram">
        <div className="overlap-set">
          <small>{spec.left.label}</small>
          <b>{spec.left.value}</b>
        </div>
        <div
          className={`overlap-intersection ${spec.intersection.tone ?? "normal"}`}
        >
          <small>交集</small>
          <b>{spec.intersection.label}</b>
          <span>{spec.intersection.value}</span>
        </div>
        <div className="overlap-set">
          <small>{spec.right.label}</small>
          <b>{spec.right.value}</b>
        </div>
        <p className="overlap-formula">{spec.formula}</p>
      </div>
    );
  } else if (spec.kind === "curve") {
    const x = (index: number) =>
      42 + index * (500 / Math.max(1, spec.stages.length - 1));
    const y = (value: number) => 148 - (value / 100) * 110;
    body = (
      <div className="curve-diagram">
        <svg
          viewBox="0 0 584 168"
          role="img"
          aria-label={`${spec.title}曲线图`}
        >
          {[30, 65, 100, 135].map((line) => (
            <line
              className="curve-grid"
              x1="42"
              x2="542"
              y1={line}
              y2={line}
              key={line}
            />
          ))}
          {spec.series.map((series) => (
            <g
              className={`curve-line ${series.tone ?? "normal"}`}
              key={series.label}
            >
              <polyline
                fill="none"
                points={series.points
                  .map((value, index) => `${x(index)},${y(value)}`)
                  .join(" ")}
              />
              {series.points.map((value, index) => (
                <circle
                  cx={x(index)}
                  cy={y(value)}
                  r="3.5"
                  key={`${series.label}-${index}`}
                />
              ))}
            </g>
          ))}
        </svg>
        <div className="curve-stages">
          {spec.stages.map((stage) => (
            <span key={stage}>{stage}</span>
          ))}
        </div>
        <div className="curve-legend">
          {spec.series.map((series) => (
            <span className={series.tone ?? "normal"} key={series.label}>
              <i /> {series.label}
            </span>
          ))}
        </div>
      </div>
    );
  } else if (spec.kind === "trace") {
    body = (
      <div className="trace-diagram">
        {spec.spans.map((span) => (
          <div className={span.tone ?? "normal"} key={span.label}>
            <div
              className="trace-label"
              style={{ paddingLeft: `${span.depth * 16}px` }}
            >
              <b>{span.label}</b>
              <small>{span.detail}</small>
            </div>
            <div className="trace-track">
              <span
                style={{
                  left: `${span.start}%`,
                  width: `${span.end - span.start}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (spec.kind === "loop") {
    body = (
      <div className="loop-diagram">
        <div className="loop-cycle">
          {spec.steps.map((item, index) => (
            <div className={item.tone ?? "normal"} key={item.label}>
              <span>0{index + 1}</span>
              <b>{item.label}</b>
              <small>{item.detail}</small>
            </div>
          ))}
        </div>
        <p className="loop-return">↺ 未满足退出条件时回到“观察”</p>
        <div className="loop-exits">
          <b>退出条件</b>
          {spec.exits.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </div>
      </div>
    );
  } else if (spec.kind === "hub") {
    body = (
      <div className="hub-diagram">
        <div className={`hub-center ${spec.center.tone ?? "normal"}`}>
          <b>{spec.center.label}</b>
          <span>{spec.center.detail}</span>
        </div>
        <div className="hub-line" aria-hidden="true" />
        <div className="hub-nodes">
          {spec.nodes.map((node) => (
            <div className={node.tone ?? "normal"} key={node.label}>
              <b>{node.label}</b>
              <span>{node.detail}</span>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    body = (
      <div className="positions-diagram">
        {spec.zones.map((zone, index) => (
          <div className={zone.tone ?? "normal"} key={zone.label}>
            <span>0{index + 1}</span>
            <b>{zone.label}</b>
            <small>{zone.detail}</small>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className={`diagram lesson-diagram ${spec.kind}`}>
      <div className="diagram-title">
        <b>{spec.title}</b>
        <span>{diagramKinds[spec.kind]}</span>
      </div>
      {body}
      <p className="diagram-note">{spec.note}</p>
    </div>
  );
}

export function GuideBody({
  g,
  lesson,
  draftPrefix,
  drafts,
  saveDraft,
}: {
  g: Guide;
  lesson: Lesson;
  draftPrefix: string;
  drafts: Record<string, CodeDraft>;
  saveDraft: (key: string, change: Partial<CodeDraft>) => void;
}) {
  const [step, select] = useState(0),
    [variant, pick] = useState(0);
  const type = courseTypeFor(lesson.id),
    meta = courseTypeMeta[type],
    [, input = "", expected = ""] = g.variants[variant] ?? ["", "", ""];
  const diagram = diagramFor(lesson.id);
  const draftKey = `${draftPrefix}:v${variant}`,
    reasoningKey = `${draftPrefix}:reasoning`;
  useEffect(() => {
    select(0);
    pick(0);
  }, [lesson.id]);
  return (
    <div className="guide">
      <div className="goal">
        <b>学完你能做到</b>
        <p>{g.goal}</p>
        <small>预备知识 · {g.before}</small>
      </div>
      <div className="jump">
        <Contents rich type={type} />
      </div>
      <h2 id="principle">场景与原理</h2>
      <blockquote>{g.scene}</blockquote>
      {g.theory.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <h2 id="flow">{meta.flowLabel}</h2>
      <p className="guide-hint">{meta.practiceHint}</p>
      {diagram ? (
        <LessonDiagram spec={diagram} />
      ) : (
        <div className="diagram">
          <div className="steps" data-steps={g.flow.length}>
            {g.flow.map(([label], i) => (
              <button
                type="button"
                key={label}
                aria-pressed={step === i}
                onClick={() => select(i)}
              >
                <span>0{i + 1}</span>
                {label}
                {i < g.flow.length - 1 && <ArrowRight size={15} />}
              </button>
            ))}
          </div>
          <p aria-live="polite">{g.flow[step][1]}</p>
          <button
            className="text"
            onClick={() => select((step + 1) % g.flow.length)}
          >
            {step === g.flow.length - 1 ? "回到第一步" : "下一步"}
            <ChevronRight size={15} />
          </button>
        </div>
      )}
      {meta.showCases && (
        <>
          <h2 id="cases">{meta.casesLabel}</h2>
          <table>
            <thead>
              <tr>
                <th>输入或操作</th>
                <th>预期结果</th>
                <th>排查风险</th>
              </tr>
            </thead>
            <tbody>
              {g.cases.map((row) => (
                <tr key={row[0]}>
                  {row.map((t) => (
                    <td key={t}>{t}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <h2 id="practice">{meta.practiceLabel}</h2>
      {type === "lab" ? (
        <>
          <p>{g.explain}</p>
          <div className="choices">
            {g.variants.map(([name], i) => (
              <button
                key={name}
                aria-pressed={i === variant}
                onClick={() => pick(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <small>Python · 本地模拟数据，切换样例会还原代码。</small>
          <PythonBox
            key={variant}
            initial={g.code.replace("$INPUT", input)}
            expected={expected}
            draft={drafts[draftKey]}
            onDraft={(change) => saveDraft(draftKey, change)}
          />
        </>
      ) : (
        <ReasoningBox
          guide={g}
          lesson={lesson}
          type={type}
          draft={drafts[reasoningKey]}
          onDraft={(change) => saveDraft(reasoningKey, change)}
        />
      )}
    </div>
  );
}
export function More({ g }: { g: Guide }) {
  return (
    <>
      <details className="solution">
        <summary>对照解析与验收标准</summary>
        <p>{g.solution}</p>
      </details>
      <h3>关联知识点</h3>
      {g.related.map((id) => (
        <a className="related" key={id} href={"#lesson/" + id}>
          {id}　{lessons.find((l) => l.id === id)?.title}
          <ArrowRight size={15} />
        </a>
      ))}
      <div className="references">
        延伸阅读　
        <a href={g.source[1]} target="_blank" rel="noreferrer">
          {g.source[0]} ↗
        </a>
      </div>
    </>
  );
}
