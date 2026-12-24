import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync("output/playwright", { recursive: true });
const chapter = Number(process.argv[2] || 3);
assert([3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2].includes(chapter));
const variants = {
  1: {
    size: 8,
    shot: "basic",
    phrase: "把模糊规则改写成可判定的验收条件",
    title: "需求分析与验收标准",
    target: "1.1",
    related: "1.2",
    answer: "用具体金额向产品确认门槛口径",
  },
  2: {
    size: 15,
    shot: "python",
    phrase: "先截取排名范围，再按文档 ID 去重计数",
    title: "集合与字典",
    target: "2.1",
    related: "5.3",
    answer: "把文档 ID 转成集合求交集",
  },
  3: {
    size: 12,
    shot: "foundation",
    phrase: "增量解码器",
    title: "SSE 流式输出",
    target: "3.10",
    related: "3.9",
    answer: "只替换先行词并对照回答",
  },
  4: {
    size: 15,
    shot: "special",
    phrase: "误拒率只看",
    title: "拒答与追问",
    target: "4.9",
    related: "4.4",
    answer: "对齐统计年份、地域和单位再比较",
  },
  5: {
    size: 14,
    shot: "rag",
    phrase: "倒数排名融合",
    title: "混合检索",
    target: "5.6",
    related: "3.6",
    answer: "沿检索列表和最终上下文追踪证据",
  },
  6: {
    size: 16,
    shot: "agent",
    phrase: "决定任务总时长的关键路径",
    title: "轨迹追踪 Trace",
    target: "6.14",
    related: "6.5",
    answer: "声明依赖顺序和终止条件",
  },
  7: {
    size: 15,
    shot: "eval",
    phrase: "有限样本的不确定性",
    title: "置信区间",
    target: "7.11",
    related: "7.2",
    answer: "每百条含无依据承诺的回答数",
  },
  8: {
    size: 8,
    shot: "performance",
    phrase: "以首个可展示的非空内容定义 TTFT",
    title: "首 Token 延迟 TTFT",
    target: "8.1",
    related: "2.5",
    answer: "约定以首个非空内容片段到达为准",
  },
  9: {
    size: 8,
    shot: "safety",
    phrase: "把外部资料当作数据",
    title: "指令与资料边界",
    target: "9.1",
    related: "6.3",
    answer: "作为待分析资料，保持原任务和权限边界",
  },
  10: {
    size: 10,
    shot: "assist",
    phrase: "把模型补充的规则标为假设",
    title: "需求歧义分析",
    target: "10.1",
    related: "1.1",
    answer: "要求对应原文并将假设列为待确认",
  },
  11: {
    size: 12,
    shot: "advanced",
    phrase: "把长任务执行从浏览器生命周期中分离",
    title: "评测平台架构",
    target: "11.1",
    related: "6.9",
    answer: "提交持久任务并通过 ID 查询结果",
  },
};
const { size, shot, phrase, title, target, related, answer } =
  variants[chapter];
const prefix = chapter + ".";
const b = await chromium.launch();
try {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 980 } });
  const p = await ctx.newPage(),
    url = "http://127.0.0.1:4173/";
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url);
  await p.waitForSelector(".hero");
  await p.waitForTimeout(100);
  await p.evaluate(
    ({ prefix, answer }) => {
      localStorage.removeItem(["tester", "v2"].join("-"));
      localStorage.setItem(
        "tester-v1",
        JSON.stringify({
          done: [prefix + 1],
          stars: [prefix + 1],
          read: [prefix + 1],
          notes: { [prefix + 1]: "旧版笔记" },
          practice: ["2"],
          tasks: [],
          answers: {
            [prefix + "1-0"]: answer,
          },
          role: 0,
          dark: false,
        }),
      );
    },
    { prefix, answer },
  );
  await p.reload();
  await p.waitForSelector(".hero");
  const visit = async (i) => {
    await p.goto(url + "#lesson/" + prefix + i);
    await p.waitForSelector(
      'main[data-route="lesson/' + prefix + i + '"] .guide',
    );
  };
  await visit(1);
  assert.equal(await p.locator("#note+textarea").inputValue(), "旧版笔记");
  await p.getByText("已掌握 · 撤销").waitFor();
  await p.getByText("已收藏", { exact: true }).waitFor();
  assert.equal(await p.locator(".question .yes").count(), 1);
  await p.screenshot({ path: "output/playwright/" + shot + ".png" });
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await ctx.setOffline(true);
  await p.reload();
  let count = 0;
  for (let i = 1; i <= size; i++) {
    await visit(i);
    const lab = (await p.locator(".guide .runtime").count()) === 1;
    assert.equal(
      await p.locator("#cases + table tbody tr").count(),
      lab ? 3 : 0,
    );
    assert.equal(await p.locator(".reasoning-box").count(), lab ? 0 : 1);
    if (await p.locator(".steps").count()) {
      const step = p.locator(".steps button").last();
      await step.click();
      assert.equal(await step.getAttribute("aria-pressed"), "true");
    } else await p.locator(".lesson-diagram").waitFor();
    assert.equal(await p.locator(".lesson-result").count(), 1);
    for (const option of await p.locator(".choices button").all()) {
      await option.click();
      await p.getByText("运行代码", { exact: true }).click();
      await p.waitForFunction(
        () => !document.querySelector(".runtime .primary").disabled,
      );
      assert.match(
        await p.innerText(".runtime summary"),
        /与示例一致/,
        prefix + i + (await p.innerText(".runtime pre")),
      );
      count++;
    }
    if (i === Math.min(10, size)) {
      await p.locator("#practice").scrollIntoViewIfNeeded();
      await p.screenshot({ path: "output/playwright/" + shot + "-code.png" });
    }
  }
  console.log(count, "offline examples OK");
  await p.setViewportSize({ width: 390, height: 844 });
  for (let i = 1; i <= size; i++) {
    await visit(i);
    assert.equal(
      await p.evaluate(() => document.documentElement.scrollWidth),
      390,
      prefix + i,
    );
    if (i === Math.min(6, size)) {
      await p.locator(".jump button").nth(1).click();
      await p.waitForFunction(
        () => document.querySelector("#flow").getBoundingClientRect().top < 85,
      );
      await p.screenshot({ path: "output/playwright/" + shot + "-phone.png" });
    }
  }
  await p.locator(".search").click();
  await p.getByRole("dialog").locator("input").fill(phrase);
  await p.getByRole("dialog").getByText(title).click();
  await p.locator('main[data-route="lesson/' + target + '"]').waitFor();
  await p.locator(".related").first().click();
  await p.locator('main[data-route="lesson/' + related + '"]').waitFor();
  assert.deepEqual(errors, []);
  console.log("Legacy data, tables, mobile navigation, search and links OK");
} finally {
  await b.close();
}
