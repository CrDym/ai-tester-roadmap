import { build } from "vite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const bundle = await build({
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    minify: false,
    lib: { entry: ["src/data.ts", "src/practice.ts"], formats: ["es"] },
    rollupOptions: {
      input: "content-check",
      output: { inlineDynamicImports: true },
    },
  },
  plugins: [
    {
      name: "course-check",
      resolveId(id) {
        if (id === "content-check") return id;
      },
      load(id) {
        if (id === "content-check")
          return 'export * from "/src/foundations/model.ts";export * from "/src/foundations/courseTypes.ts";export * from "/src/foundations/interview.ts";export * from "/src/foundations/diagrams.ts";export * from "/src/data.ts";export * from "/src/practice.ts"';
      },
    },
  ],
});
const {
  loadAllGuides,
  courseTypeFor,
  courseTypeMeta,
  courseTypeOrder,
  interviewFor,
  interviewKeys,
  diagramFor,
  lessons,
  chapters,
  schedule,
  weights,
  bank,
  labs,
  scripts,
  demo,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundle[0].output[0].code).toString("base64")
);
const model = await loadAllGuides();
assert.equal(interviewKeys().mapped.length, lessons.length);
for (const lesson of lessons) {
  const entry = interviewFor(lesson.id);
  assert(entry, lesson.id + " interview");
  assert(entry.source.title.trim(), lesson.id + " interview title");
  assert(entry.source.url.startsWith("https://"), lesson.id + " interview url");
  assert(entry.source.outline.length >= 2, lesson.id + " interview outline");
}
const tasks = readFileSync("src/tasks.txt", "utf8").trim().split("\n");
assert.deepEqual(
  chapters.map((ch) => ch.items.length),
  [8, 15, 12, 15, 14, 16, 15, 8, 8, 10, 12],
);
assert.equal(new Set(tasks).size, 133);
assert.equal(tasks.length, lessons.length);
assert.equal(new Set(lessons.map((l) => l.id)).size, 133);
assert.equal(schedule.length, 12);
assert.deepEqual(
  schedule
    .flat()
    .map((l) => l.id)
    .sort(),
  lessons.map((l) => l.id).sort(),
);
assert.equal(new Set(bank.map((q) => q.key)).size, 310);
assert.equal(new Set(bank.map((q) => q.q)).size, 310);
bank.forEach((q) => assert(q.a && q.b && q.why && q.a !== q.b, q.q));
weights.forEach((w) =>
  assert.equal(
    w.reduce((a, b) => a + b),
    100,
  ),
);
assert.equal(labs.length + scripts.length, 24);
labs.forEach((lab, i) => {
  for (let n = lab[3]; n <= lab[4]; n++)
    assert(!/NaN|undefined|Infinity/.test(demo(i, n).join("")));
});
scripts.forEach(([, , code]) => execFileSync("python3", ["-c", code]));
console.log(
  "11 chapters / 133 lessons and tasks / 310 questions / 24 labs / 12 weeks: OK",
);
assert.deepEqual(
  Object.keys(model),
  chapters.flatMap((c) => c.items).map((l) => l.id),
);
let runs = 0,
  batch = 0,
  caseRows = 0,
  diagrams = 0,
  diagramTypes = new Set(),
  diagramCounts = { lab: 0, simulation: 0, decision: 0 },
  typeCounts = { lab: 0, simulation: 0, decision: 0 };
for (const [id, g] of Object.entries(model)) {
  const courseType = courseTypeFor(id);
  assert.ok(courseType in courseTypeMeta, id + " " + courseType);
  typeCounts[courseType]++;
  assert(
    g.goal &&
      g.before &&
      g.scene &&
      g.theory.length >= 3 &&
      g.solution &&
      g.explain &&
      g.follow.length === 2 &&
      g.source[1].startsWith("https://"),
    id,
  );
  assert.equal(new Set(g.related).size, 3, id);
  const diagram = diagramFor(id);
  if (courseType === "simulation") assert(diagram, id + " simulation diagram");
  if (diagram) {
    assert(diagram.title.trim(), id + " diagram title");
    assert(diagram.note.trim(), id + " diagram note");
    diagrams++;
    diagramCounts[courseType]++;
    diagramTypes.add(diagram.kind);
    if (diagram.kind === "matrix") {
      assert(
        diagram.marks || diagram.cells,
        id + " matrix needs marks or cells",
      );
    }
    if (diagram.kind === "overlap") {
      assert(diagram.formula.trim(), id + " overlap formula");
    }
  }
  assert(
    g.flow.length >= 2 && g.flow.length <= 6,
    id + " flow length " + g.flow.length,
  );
  if (courseType !== "lab") {
    assert.equal(g.cases.length, 0, id + " exposes cases outside lab");
  } else {
    assert.equal(g.cases.length, 3, id);
    caseRows += g.cases.length;
  }
  assert(
    g.related.every((r) => lessons.some((l) => l.id === r)),
    id,
  );
  if (courseType === "lab") {
    assert(g.code.trim(), id + " missing code");
    assert(g.variants.length >= 2, id);
    for (const [name, input, expected] of g.variants) {
      const code = g.code.replace("$INPUT", input);
      assert.equal(
        execFileSync("python3", ["-c", code], { encoding: "utf8" }).trim(),
        expected,
        id + " " + name,
      );
      runs++;
      if (/^(1|2|8|9|10|11)\./.test(id)) batch++;
    }
  } else {
    assert.equal(g.code, "", id + " exposes code outside lab");
    assert.equal(g.variants.length, 0, id + " exposes variants outside lab");
  }
}
console.log(
  "Chapters 1–11: 133 guides across " +
    courseTypeOrder.length +
    " course types (" +
    courseTypeOrder.map((type) => type + " " + typeCounts[type]).join(", ") +
    "), " +
    caseRows +
    " lab test cases, " +
    runs +
    " lab Python outputs verified. Final batch: " +
    batch,
);
console.log(
  "Interview references: " +
    interviewKeys().mapped.length +
    " lessons mapped to " +
    interviewKeys().sources.length +
    " curated public question sources.",
);
console.log(
  "Content diagrams: " +
    diagrams +
    " lessons (" +
    courseTypeOrder.map((type) => type + " " + diagramCounts[type]).join(", ") +
    ") use " +
    diagramTypes.size +
    " content-specific diagram types.",
);
