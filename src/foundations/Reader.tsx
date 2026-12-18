import { useState, useEffect, useRef } from "react";
import { ArrowRight, Play, RotateCcw, ChevronRight } from "lucide-react";
import { lessons, type Lesson } from "../data";
import type { CodeDraft } from "../learning";
import type { Guide } from "./model";
import { courseTypeFor, courseTypeMeta, type CourseType } from "./courseTypes";
import { interviewFor } from "./interview";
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
  const draftKey = `${draftPrefix}:v${variant}`,
    reasoningKey = `${draftPrefix}:reasoning`;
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
