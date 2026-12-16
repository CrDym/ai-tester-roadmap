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
          return 'export * from "/src/foundations/model.ts";export * from "/src/data.ts";export * from "/src/practice.ts"';
      },
    },
  ],
});
const {
  loadAllGuides,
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
  chapters
    .flatMap((c) => c.items)
    .map((l) => l.id),
);
let runs = 0,
  batch = 0,
  caseRows = 0;
for (const [id, g] of Object.entries(model)) {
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
  assert.equal(g.flow.length, 4, id);
  assert.equal(g.cases.length, 3, id);
  caseRows += g.cases.length;
  assert(
    g.related.every((r) => lessons.some((l) => l.id === r)),
    id,
  );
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
}
console.log(
  "Chapters 1–11: 133 guides, " +
    caseRows +
    " test cases, " +
    runs +
    " Python outputs verified. Final batch: " +
    batch,
);
