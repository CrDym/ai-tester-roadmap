import { readdirSync, readFileSync } from "node:fs";

const roots = ["src", "research", "AI测试工程师招聘与技能树.md", "README.md"];
function files(path) {
  try {
    return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
      const full = path + "/" + entry.name;
      return entry.isDirectory() ? files(full) : [full];
    });
  } catch {
    return /\.(?:md|ts|tsx|json)$/.test(path) ? [path] : [];
  }
}
const urls = [
  ...new Set(
    roots
      .flatMap(files)
      .flatMap((path) =>
        [
          ...readFileSync(path, "utf8").matchAll(/https:\/\/[^\s"'`)<>\]]+/g),
        ].map((match) => match[0].replace(/[.,;:，。；：、]+$/, "")),
      ),
  ),
];

const results = [];
async function check(url) {
  let last;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        redirect: "follow",
        headers: { "user-agent": "Mozilla/5.0 AI-Tester-Link-Audit/1.0" },
        signal: AbortSignal.timeout(15000),
      });
      await response.body?.cancel();
      return { url, status: response.status, final: response.url };
    } catch (error) {
      last = String(error?.message || error);
    }
  }
  return { url, error: last };
}

let cursor = 0;
await Promise.all(
  Array.from({ length: 6 }, async () => {
    while (cursor < urls.length) {
      const index = cursor++;
      results[index] = await check(urls[index]);
    }
  }),
);
const ok = results.filter((row) => row.status && row.status < 400);
const restricted = results.filter((row) =>
  [401, 403, 405, 429].includes(row.status),
);
const broken = results.filter(
  (row) => row.status && row.status >= 400 && ![401, 403, 405, 429].includes(row.status),
);
const unverified = results.filter((row) => row.error);
console.log(
  JSON.stringify(
    {
      total: urls.length,
      ok: ok.length,
      restricted: restricted.length,
      unverified: unverified.length,
      broken: broken.length,
      restrictedRows: restricted,
      unverifiedRows: unverified,
      brokenRows: broken,
    },
    null,
    2,
  ),
);
if (broken.length) process.exitCode = 1;
