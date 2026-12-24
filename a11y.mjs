import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";

mkdirSync("output/playwright", { recursive: true });
const url = "http://127.0.0.1:4173/";
const routes = [
  "home",
  "tree",
  "courses/6",
  "lesson/1.3",
  "lesson/1.4",
  "lesson/1.8",
  "lesson/3.1",
  "lesson/4.12",
  "lesson/5.3",
  "lesson/5.6",
  "lesson/6.12",
  "lesson/7.14",
  "lesson/8.5",
  "lesson/10.2",
  "lesson/6.14",
  "labs/17",
  "path",
  "jobs/mock",
  "jobs/sample",
  "tools",
  "changelog",
  "me",
  "me/due",
  "me/backup",
];
const profiles = [
  ["chromium", chromium, devices["Pixel 7"], "android"],
  ["webkit", webkit, devices["iPhone 13"], "iphone"],
];

async function audit(page, route) {
  const result = await page.evaluate(() => {
    const name = (el) =>
      (
        el.getAttribute("aria-label") ||
        el.getAttribute("title") ||
        el.textContent ||
        ""
      ).trim();
    const controls = [...document.querySelectorAll("input,textarea,select")]
      .filter((el) => !el.hidden && getComputedStyle(el).display !== "none")
      .map((el) => ({
        tag: el.tagName,
        name: (
          el.getAttribute("aria-label") ||
          el.getAttribute("title") ||
          el.getAttribute("placeholder") ||
          el.closest("label")?.textContent ||
          ""
        ).trim(),
      }));
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    return {
      lang: document.documentElement.lang,
      nav: document.querySelectorAll("nav").length,
      main: document.querySelectorAll("main").length,
      imagesWithoutAlt: [...document.querySelectorAll("img:not([alt])")].length,
      unnamedButtons: [...document.querySelectorAll("button")]
        .filter((el) => !name(el) && !el.getAttribute("aria-labelledby"))
        .map((el) => el.outerHTML.slice(0, 100)),
      unnamedControls: controls.filter((item) => !item.name),
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      overflow: document.documentElement.scrollWidth - innerWidth,
    };
  });
  assert.equal(result.lang, "zh-CN", route + " lang");
  assert(result.nav >= 1 && result.main === 1, route + " landmarks");
  assert.equal(result.imagesWithoutAlt, 0, route + " image alt");
  assert.deepEqual(result.unnamedButtons, [], route + " button names");
  assert.deepEqual(result.unnamedControls, [], route + " control names");
  assert.deepEqual(result.duplicateIds, [], route + " duplicate ids");
  assert(
    result.overflow <= 1,
    route + " horizontal overflow " + result.overflow,
  );
}

for (const [engineName, engine, device, suffix] of profiles) {
  const browser = await engine.launch();
  try {
    const { defaultBrowserType: _, ...profile } = device;
    const context = await browser.newContext(profile);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.setDefaultTimeout(30000);

    await page.goto(url);
    await page.waitForSelector(".hero");
    if (engineName === "webkit") {
      await page.locator(".skip-link").focus();
    } else {
      await page.keyboard.press("Tab");
    }
    assert.equal(
      await page.evaluate(() => document.activeElement?.className),
      "skip-link",
      engineName + " skip control focus",
    );
    await page.keyboard.press("Enter");
    assert.equal(
      await page.evaluate(() => document.activeElement?.id),
      "main",
      engineName + " skip target",
    );
    await page.keyboard.press("ControlOrMeta+k");
    await page.getByRole("dialog").waitFor();
    assert.equal(
      await page.evaluate(() =>
        document.activeElement?.getAttribute("aria-label"),
      ),
      "搜索课程关键词",
    );
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });

    for (const route of routes) {
      if (route === "home") {
        await page.goto(url);
        await page.waitForSelector(".hero");
      } else {
        await page.goto(url + "#" + route);
        await page.waitForSelector('main[data-route="' + route + '"]');
      }
      await audit(page, route);
    }

    await page.goto(url + "#lesson/3.1");
    await page.waitForSelector('main[data-route="lesson/3.1"]');
    await page.screenshot({
      path: "output/playwright/a11y-" + suffix + ".png",
    });

    if (engineName === "chromium") {
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await page.reload();
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
    }
    await page.goto(url + "#labs/17");
    await page.waitForSelector('main[data-route="labs/17"]');
    await page.getByText("运行代码", { exact: true }).click();
    await page.waitForFunction(
      () => !document.querySelector("pre")?.textContent?.includes("正在加载"),
    );
    assert.equal((await page.innerText("pre")).trim(), "0.75");
    assert.deepEqual(errors, []);
    console.log(
      engineName +
        " mobile, accessibility and " +
        (engineName === "chromium" ? "offline" : "online") +
        " Python: OK",
    );
  } finally {
    await browser.close();
  }
}
