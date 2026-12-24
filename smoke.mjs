import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
mkdirSync("output/playwright", { recursive: true });
const b = await chromium.launch();
const storageKey = ["tester", "v2"].join("-");
const legacyStorageKey = ["tester", "v1"].join("-");
try {
  const ctx = await b.newContext({
    viewport: { width: 1366, height: 920 },
    acceptDownloads: true,
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(15000);
  const url = "http://127.0.0.1:4173/";
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = async (title) =>
    p.getByRole("button", { name: title, exact: true }).first().click();
  const shot = (name) =>
    p.screenshot({
      path: "output/playwright/" + name + ".png",
      timeout: 30000,
    });
  const visit = async (route) => {
    await p.goto(url + "#" + route);
    await p.waitForFunction(
      (r) => document.querySelector("main")?.getAttribute("data-route") === r,
      route,
    );
  };
  await p.goto(url);
  await p.waitForSelector(".hero");
  await shot("home");
  await p.getByText("传统测试转型", { exact: true }).waitFor();
  await p.getByText(/做 11 题诊断/).waitFor();
  assert.equal(await p.locator(".backup-reminder").count(), 0);
  await click("开始学习");
  await p.waitForSelector("article");
  assert.equal(await p.getByLabel("Python 代码").count(), 0);
  await p.getByLabel("行动、依据与缺失证据").fill("先明确口径，再列出缺失证据");
  await click("对照参考判断");
  await p.getByText("参考判断", { exact: true }).waitFor();
  const interview = p.getByLabel("面试题作答：需求分析与验收标准");
  await interview.fill(
    "先确认测试目标和业务口径，再设计覆盖、执行回归并说明残余风险",
  );
  await click("对照回答框架");
  await p.getByText("公开题回答骨架", { exact: true }).waitFor();
  await p.locator("#interview").scrollIntoViewIfNeeded();
  await shot("interview");
  await click("收藏");
  await p
    .getByPlaceholder("写下判断依据、验证步骤或还没想通的问题，自动保存在本机")
    .fill("回归测试笔记");
  await click("标记掌握");
  await p.locator(".question").first().getByText("默认采用订单总金额").click();
  await p.reload();
  await p.getByText("已掌握 · 撤销").waitFor();
  assert.equal(
    await p.getByLabel("行动、依据与缺失证据").inputValue(),
    "先明确口径，再列出缺失证据",
  );
  assert.equal(
    await p.getByLabel("面试题作答：需求分析与验收标准").inputValue(),
    "先确认测试目标和业务口径，再设计覆盖、执行回归并说明残余风险",
  );
  await p.getByText("参考判断", { exact: true }).waitFor();
  await p.getByText("公开题回答骨架", { exact: true }).waitFor();
  assert.equal(
    await p
      .getByPlaceholder(
        "写下判断依据、验证步骤或还没想通的问题，自动保存在本机",
      )
      .inputValue(),
    "回归测试笔记",
  );
  assert.match(await p.innerText(".lesson-result"), /本章掌握 1 [/] 8/);
  assert.match(await p.innerText(".lesson-result"), /答错 1 题/);
  await click("继续自测");
  assert.ok(
    await p
      .locator(".question")
      .nth(1)
      .locator("button")
      .first()
      .evaluate((el) => document.activeElement === el),
  );
  await click("去订正错题");
  await click("重新作答");
  await p.getByText("用具体金额向产品确认门槛口径", { exact: true }).click();
  await p.getByText("暂无错题。", { exact: false }).waitFor();
  await p.getByText(/已订正/).waitFor();
  const scheduled = await p.evaluate(
    (key) => Object.values(JSON.parse(localStorage.getItem(key)).review),
    storageKey,
  );
  assert.ok(scheduled.length > 0 && scheduled.every((item) => item.due));
  await visit("home");
  await p.getByText("明天复习 1 道题", { exact: true }).waitFor();
  assert.equal(await p.locator(".backup-reminder").count(), 0);
  await visit("tree");
  await shot("tree");
  await visit("lesson/5.3");
  await shot("lesson");
  await visit("lesson/3.2");
  await p.getByLabel("Python 代码").waitFor();
  await p.getByRole("button", { name: "运行代码", exact: true }).waitFor();
  await visit("lesson/3.1");
  await p.locator(".lesson-diagram.weights").waitFor();
  assert.equal(await p.getByLabel("Python 代码").count(), 0);
  await p.getByLabel("预测与依据").fill("最早在注意力环节丢失指代");
  await click("对照参考推演");
  await p.getByText("参考推演", { exact: true }).waitFor();
  await visit("lesson/1.4");
  await p.locator(".lesson-diagram.layers").waitFor();
  await p.getByText("接口结果的三层契约", { exact: true }).waitFor();
  await click("标记掌握");
  await p.locator(".lesson-continue button").click();
  await p.locator('main[data-route="lesson/3.1"] .guide').waitFor();
  await visit("lesson/4.12");
  await p.locator(".lesson-diagram.matrix").waitFor();
  await p.getByText("TP 7", { exact: true }).waitFor();
  await visit("lesson/5.3");
  await p.locator(".lesson-diagram.overlap").waitFor();
  await p.getByText(/Recall@5 =/).waitFor();
  await visit("lesson/1.8");
  await p.locator(".lesson-diagram.tree").waitFor();
  await p.getByText("通过率 99% 仍可能阻断发布", { exact: true }).waitFor();
  await visit("lesson/6.12");
  await p.locator(".lesson-diagram.state").waitFor();
  await p.getByText("人工确认绑定具体快照", { exact: true }).waitFor();
  await visit("lesson/7.14");
  await p.locator(".lesson-diagram.tree").waitFor();
  await p.getByText("总体 91 分仍要经过发布门禁", { exact: true }).waitFor();
  await visit("home");
  await p.getByText("本章配套实验", { exact: true }).waitFor();
  await p
    .locator(".today-grid")
    .getByText("分类指标对比", { exact: true })
    .click();
  await p.locator('main[data-route="labs/6"]').waitFor();
  await visit("path");
  await p.getByLabel("每周学习时间").selectOption("4");
  const target = await p.getByLabel("目标完成日期").inputValue();
  for (const question of await p.locator(".diagnostic-question").all()) {
    await question.locator("button").first().click();
  }
  await click("应用诊断结果");
  await p.getByText("初始能力诊断", { exact: true }).waitFor();
  assert.equal(await p.getByLabel("每周学习时间").inputValue(), "4");
  assert.equal(await p.getByLabel("目标完成日期").inputValue(), target);
  assert.match(await p.innerText(".diagnostic-result"), /答对 [1-9] [/] 11/);
  assert.equal(await p.locator(".week .lessonrow").count(), 131);
  await p.locator(".diagnostic-result summary").last().click();
  await p.locator(".skip-chapters input").first().check();
  await p.reload();
  await p.locator(".diagnostic-result").waitFor();
  assert.equal(await p.locator(".week .lessonrow").count(), 125);
  await click("恢复全部章节");
  assert.equal(await p.locator(".week .lessonrow").count(), 131);
  await p.getByLabel("每周学习时间").selectOption("8");
  assert.equal(
    await p.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)).plan.weeklyHours,
      storageKey,
    ),
    8,
  );
  await visit("jobs/sample");
  assert.equal(await p.locator(".question a").count(), 21);
  await visit("tools");
  assert.equal(await p.locator(".tool-card").count(), 21);
  await p.getByRole("tab", { name: "安全与模型基础" }).click();
  assert.equal(await p.locator(".tool-card").count(), 3);
  const toolSearch = p.getByLabel("搜索工具、使用场景或命令");
  await toolSearch.fill("MCP");
  await p.getByText("没有匹配的工具", { exact: true }).waitFor();
  await p.getByRole("tab", { name: "全部" }).click();
  assert.equal(await p.locator(".tool-card").count(), 2);
  await toolSearch.fill("");
  assert.equal(await p.locator(".tool-card").count(), 21);
  await visit("labs/4");
  assert.match(await p.innerText("blockquote"), /75%/);
  await click("标记实验完成");
  await p.getByText("已完成 · 撤销").waitFor();
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  console.log(
    await p.evaluate(async () => [
      location.href,
      await caches.keys(),
      !!(await caches.match(location.href)),
    ]),
  );
  await ctx.setOffline(true);
  p.on("requestfailed", (req) => console.log(req.url(), req.failure()));
  await p.reload();
  await p.getByText("已完成 · 撤销").waitFor();
  await click("更新日志");
  await p.locator('main[data-route="changelog"]').waitFor();
  await p.reload();
  await p.locator(".timeline time").first().waitFor();
  assert.equal(await p.title(), "更新日志 · AI Tester");
  assert.equal(await p.innerText('nav [aria-current="page"]'), "更新日志");
  const dates = await p.locator(".timeline time").allTextContents();
  assert.deepEqual(dates, [...new Set(dates)].sort().reverse());
  await p.getByRole("link", { name: "查看状态迁移图" }).click();
  await p
    .locator('main[data-route="lesson/1.3"] .lesson-diagram.state')
    .waitFor();
  await click("返回更新日志");
  await p.locator(".timeline").waitFor();
  await visit("labs/17");
  await p.getByLabel("Python 代码").fill('print("草稿")');
  await visit("labs/4");
  await visit("labs/17");
  assert.equal(await p.getByLabel("Python 代码").inputValue(), 'print("草稿")');
  await p.getByLabel("Python 代码").fill('print("0.75")');
  await click("运行代码");
  await p.waitForFunction(
    () => !document.querySelector("pre").textContent.includes("正在加载"),
  );
  assert.equal((await p.innerText("pre")).trim(), "0.75");
  await visit("labs/4");
  await visit("labs/17");
  assert.equal(await p.getByLabel("Python 代码").inputValue(), 'print("0.75")');
  await p.getByText("上次运行", { exact: false }).waitFor();
  console.log("offline and Python OK");
  await ctx.setOffline(false);
  await visit("me/backup");
  const download = p.waitForEvent("download");
  await click("导出记录");
  const file = await (await download).path();
  await p.locator("input[type=file]").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await p.getByText("备份格式不正确", { exact: false }).waitFor();
  p.once("dialog", (d) => d.accept());
  await p.locator("input[type=file]").setInputFiles({
    name: "backup.json",
    mimeType: "application/json",
    buffer: readFileSync(file),
  });
  await p.getByText("恢复成功").waitFor();
  await p.locator(".search").click();
  await p.getByRole("dialog").locator("input").fill("幻觉检测");
  await p.getByRole("dialog").getByText("幻觉检测").click();
  await p.getByRole("heading", { name: "幻觉检测" }).waitFor();
  await p.locator('header button[title="切换主题"]').click();
  await p.waitForSelector("html.dark");
  await p.locator('header button[title="切换主题"]').click();
  await visit("jobs/mock");
  await click("开始模拟面试");
  await p.getByLabel("模拟面试回答").fill("先核对业务口径，再补充边界样例");
  await p.reload();
  assert.equal(
    await p.getByLabel("模拟面试回答").inputValue(),
    "先核对业务口径，再补充边界样例",
  );
  for (let i = 0; i < 5; i++) {
    await click("查看参考答案");
    await click(i === 0 ? "需要复习" : "已能解释");
  }
  await p.getByText("自评掌握 4 / 5").waitFor();
  await p.locator(".mock-followup a").click();
  await click("返回面试复盘");
  await p.getByText("自评掌握 4 / 5").waitFor();
  await p.reload();
  await p.getByText("最近一轮 · 已自动保存").waitFor();
  await p.getByText("自评掌握 4 / 5").waitFor();
  await visit("home");
  await p.getByText("今天学什么").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "home",
    "courses/5",
    "lesson/1.3",
    "lesson/1.4",
    "lesson/1.8",
    "lesson/4.12",
    "lesson/5.3",
    "lesson/5.6",
    "lesson/8.5",
    "lesson/10.2",
    "lesson/11.4",
    "jobs",
    "jobs/bank",
    "jobs/sample",
    "tree",
    "labs",
    "labs/4",
    "labs/17",
    "me/due",
    "me/backup",
    "path",
    "tools",
    "changelog",
  ]) {
    await visit(route);
    if (["home", "tree", "lesson/5.3"].includes(route))
      await shot("phone-" + route.replace("/", "-"));
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
      route,
    );
  }
  // Move just the test browser to the due date. The first answer must stay hidden until submission.
  await p.clock.setFixedTime(new Date(scheduled[0].due + "T12:00:00"));
  await visit("me/due");
  const due = p.locator(".daily-review .question");
  assert.equal(await due.locator("button:enabled").count(), 2);
  assert.equal(await due.locator(".yes,.no").count(), 0);
  await due.getByText("用具体金额向产品确认门槛口径", { exact: true }).click();
  await due.getByText(/正确。/).waitFor();
  await click("完成今日复习");
  assert.equal(await due.count(), 0);
  await p.reload();
  await p.getByText("今天没有到期题目。", { exact: false }).waitFor();
  assert.equal(
    await p.evaluate(
      (key) =>
        Object.values(JSON.parse(localStorage.getItem(key)).review)[0].interval,
      storageKey,
    ),
    3,
  );
  // An old backup may have skipped all chapters. Never send it back to lesson 1.1.
  const allCorrect = await p.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    storageKey,
  );
  await visit("path");
  await click("修改诊断");
  for (const [i, q] of (
    await p.locator(".diagnostic-question").all()
  ).entries()) {
    const correct = await q
      .locator("button")
      .nth((i * 7 + 3) % 11 < 5 ? 0 : 1)
      .innerText();
    allCorrect.plan.diagnostic[i] = correct;
  }
  delete allCorrect.plan.skippedChapters;
  await p.evaluate(
    ([key, store]) => localStorage.setItem(key, JSON.stringify(store)),
    [storageKey, allCorrect],
  );
  await p.reload();
  await p.getByText("路线内暂无待学课程").waitFor();
  await visit("home");
  await p.locator(".hero").getByText("调整跳过的章节").click();
  await click("恢复全部章节");
  await p.reload();
  await p.locator(".diagnostic-result").waitFor();
  assert.equal(await p.locator(".week .lessonrow").count(), 131);
  const bad = await ctx.newPage();
  await bad.goto(url);
  await bad.evaluate((key) => localStorage.setItem(key, "{broken"), storageKey);
  await bad.reload();
  await bad.getByText("学习记录已保护").waitFor();
  assert.equal(
    await bad.evaluate((key) => localStorage.getItem(key), storageKey),
    "{broken",
  );
  bad.once("dialog", (dialog) => dialog.accept());
  await bad.getByRole("button", { name: "重置为空白记录" }).click();
  await bad.getByText("今天学什么").waitFor();

  const legacy = await ctx.newPage();
  await legacy.goto(url);
  await legacy.evaluate((key) => {
    localStorage.clear();
    localStorage.setItem(
      key,
      JSON.stringify({
        done: ["1.1"],
        read: ["1.1"],
        stars: [],
        practice: [],
        tasks: [],
        notes: { 1.1: "旧版笔记" },
        answers: {},
        role: 0,
        dark: false,
      }),
    );
  }, legacyStorageKey);
  await legacy.reload();
  await legacy.getByText("今天学什么").waitFor();
  const migrated = await legacy.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)),
    storageKey,
  );
  assert.deepEqual(migrated.done, ["1.1"]);
  assert.equal(migrated.notes["1.1"], "旧版笔记");
  assert.deepEqual(errors, []);
  console.log("All smoke checks passed");
} finally {
  await b.close();
}
