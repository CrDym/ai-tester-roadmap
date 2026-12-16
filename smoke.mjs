import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
mkdirSync("output/playwright", { recursive: true });
const b = await chromium.launch();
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
  await click("开始学习");
  await p.waitForSelector("article");
  await click("收藏");
  await p.getByPlaceholder("写下判断依据、验证步骤或还没想通的问题，自动保存在本机").fill("回归测试笔记");
  await click("标记掌握");
  await p.locator(".question").first().getByText("默认采用订单总金额").click();
  await p.reload();
  await p.getByText("已掌握 · 撤销").waitFor();
  assert.equal(await p.getByPlaceholder("写下判断依据、验证步骤或还没想通的问题，自动保存在本机").inputValue(), "回归测试笔记");
  await visit("me/review");
  await click("重新作答");
  await p.getByText("用具体金额向产品确认门槛口径", { exact: true }).click();
  await p.getByText("暂无错题。", { exact: false }).waitFor();
  await visit("tree");
  await shot("tree");
  await visit("lesson/5.3");
  await shot("lesson");
  await visit("jobs/sample");
  assert.equal(await p.locator(".question a").count(), 21);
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
  await visit("labs/17");
  await click("运行代码");
  await p.waitForFunction(
    () => !document.querySelector("pre").textContent.includes("正在加载"),
  );
  assert.equal((await p.innerText("pre")).trim(), "0.75");
  console.log("offline and Python OK");
  await ctx.setOffline(false);
  await visit("me/backup");
  const download = p.waitForEvent("download");
  await click("导出记录");
  const file = await (await download).path();
  await p
    .locator("input[type=file]")
    .setInputFiles({
      name: "invalid.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
  await p.getByText("备份格式不正确", { exact: false }).waitFor();
  p.once("dialog", (d) => d.accept());
  await p
    .locator("input[type=file]")
    .setInputFiles({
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
  for (let i = 0; i < 5; i++) {
    await click("查看参考答案");
    await click("已能解释");
  }
  await p.getByText("自评掌握 5 / 5").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "home",
    "courses/5",
    "lesson/5.3",
    "jobs",
    "jobs/bank",
    "jobs/sample",
    "tree",
    "labs",
    "labs/4",
    "labs/17",
    "me/backup",
    "path",
    "tools",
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
  assert.deepEqual(errors, []);
  console.log("All smoke checks passed");
} finally {
  await b.close();
}
