import { useState, useEffect, useRef } from "react";
import { ArrowRight, Play, RotateCcw, ChevronRight } from "lucide-react";
import { lessons } from "../data";
import type { CodeDraft } from "../learning";
import type { Guide } from "./model";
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
export function Contents({ rich }: { rich: boolean }) {
  const toc = rich
    ? [
        ["principle", "场景与原理"],
        ["flow", "流程图解"],
        ["cases", "测试用例"],
        ["code", "代码实验"],
        ["exercise", "课后自测"],
        ["try", "动手验证"],
        ["note", "学习笔记"],
      ]
    : [
        ["principle", "判断依据"],
        ["exercise", "课后自测"],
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
  draftPrefix,
  drafts,
  saveDraft,
}: {
  g: Guide;
  draftPrefix: string;
  drafts: Record<string, CodeDraft>;
  saveDraft: (key: string, change: Partial<CodeDraft>) => void;
}) {
  const [step, select] = useState(0),
    [variant, pick] = useState(0);
  const [, input, expected] = g.variants[variant];
  const draftKey = `${draftPrefix}:v${variant}`;
  return (
    <div className="guide">
      <div className="goal">
        <b>学完你能做到</b>
        <p>{g.goal}</p>
        <small>预备知识 · {g.before}</small>
      </div>
      <div className="jump">
        <Contents rich />
      </div>
      <h2 id="principle">场景与原理</h2>
      <blockquote>{g.scene}</blockquote>
      {g.theory.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <h2 id="flow">流程图解</h2>
      <div className="diagram">
        <div className="steps">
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
      <h2 id="cases">测试用例</h2>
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
      <h2 id="code">代码实验</h2>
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
