# V1.1 第一批测试报告

2026-12-16，在本机 Vite 生产预览服务和 Playwright Chromium 临时上下文执行。

|检查|结果|
|---|---|
|npm run check|通过。11 章 133 节，310 题，24 项实验，12 周计划。新增 12 节详课，36 行测试用例，35 组 Python 示例在本机逐项比对输出。|
|npm run build|通过。TypeScript、Vite 及离线资源构建成功。|
|npm run smoke|通过。原有进度、笔记、错题、导入导出、搜索、主题、模拟面试、离线刷新、实验室与窄屏回归。|
|npm run chapter|通过。旧格式模拟数据的笔记、收藏、答题和完成状态均可读取。断网后执行 35 组课内 Python 示例，全部与预期一致。检查 12 节的流程、表格、390px 页面宽度及目录、检索、关联跳转。|
|unzip -tq|通过。静态包可解压。|

截图见 output/playwright/foundation.png、foundation-code.png、foundation-phone.png。浏览器尺寸为 1440×980 和 390×844，移动端采用模拟视口。没有使用个人学习数据，未做真实设备、模型供应商或外部文档可用性测试。自动比对覆盖预设程序的输出，不能验证任意修改后代码的教学正确性。

## V1.1 第二批 · 2026-12-16

- npm run check、npm run build 通过。两章 27 节详课，81 条测试表记录，83 组 Python 本机输出与预期一致。全站 133 节、310 道测验、24 项实验室项目的校验通过。
- npm run chapter -- 4 通过。Chromium 断网重载后逐一执行 48 组样例，验证 15 节的步骤切换、用例表和 390px 页面宽度。核对 4.1 模拟旧笔记、已掌握、收藏与正确回答；以“误拒率只看”搜索进入 4.9，再跳转 4.4。
- npm run chapter -- 3 和 npm run smoke 通过。35 组第一批示例断网执行成功。原有学习记录、备份导入导出、错题、模拟面试及实验室回归通过。
- output/playwright/special.png、special-code.png、special-phone.png 为桌面与模拟手机视口截图。未使用真实模型或真实移动设备，未核验站外资料的实时可用性。
- AI-Tester-v1.1-batch2.zip 解压校验通过。保留第一批压缩包，通用下载包同步为第二批。

## V1.1 第三批 · 2026-12-16
npm run check、build、smoke、chapter -- 5 通过。三章共 126 组 Python 本地输出验证。本批 43 组在 Chromium 断网执行通过。验证 14 节用例表、步骤、390px 模拟宽度、旧格式记录、搜索及关联跳转。压缩包通过解压校验。未连接真实知识库或 Ragas 服务。

## V1.1 第四批 · 2026-12-16

- npm run check 通过。全站 133 节、310 题、24 项实验与 12 周计划保持有效。第 3 至 6 章共 57 节详课、171 条输入与预期对照、174 组 Python 本机输出核对通过，其中第 6 章 48 组。
- npm run build 通过。npm run chapter -- 6 在 Chromium 临时上下文验证旧记录与 6.1 原答案，恢复离线后逐项执行 48 组样例，并核对步骤、用例表、390px 宽度、搜索和关联跳转。截图保存在 output/playwright/agent*.png。
- npm run smoke 与 npm run chapter -- 5 回归通过。未连接真实模型、MCP 服务、日历或业务系统。样例验证预录状态和程序输出，不能代替真实授权、网络故障注入或生产对账。

## V1.1 第五批 · 2026-12-16

- npm run check 通过。第 3 至 7 章共 72 节详课、216 条输入与预期对照、219 组 Python 本机输出核对通过，其中第 7 章 45 组。全站 133 节、310 题、24 项实验与 12 周计划保持有效。
- npm run build 通过。npm run chapter -- 7 在 Chromium 临时上下文核对旧记录与 7.1 原答案，恢复离线后执行 45 组样例，并检查步骤、用例表、390px 宽度、搜索和关联跳转。截图为 output/playwright/eval*.png。
- npm run smoke 通过。合成标签、评分和预录裁判结果只用于教学计算，未连接真实评审模型、线上流量或发布平台。

## V1.1 第六批 · 2026-12-16

- npm run check 通过。全站 11 章 133 节、133 个任务、310 道测验、24 项实验与 12 周计划保持有效。133 节详课含 399 条输入与预期对照，387 组 Python 本机输出核对通过；本批 61 节新增 168 组。
- npm run build 通过。新增第 1、2、8、9、10、11 章分别在 Chromium 临时上下文验证旧记录、原题答案、步骤与用例表、390px 宽度、搜索和关联跳转，断网后执行本批全部 168 组样例。截图为 basic、python、performance、safety、assist、advanced 前缀及 code/phone 版本。
- npm run smoke 通过。脚本中的笔记框选择器从泛化 textarea 改为占位文本，以适配第 1 章已含代码编辑器的新布局；全站学习记录、错题、备份导入导出、实验室、离线刷新与 Python 仍通过。
- 示例只模拟计算、协议、状态和判断，不连接真实模型、平台、业务系统或机器人；不能替代真实安全测试、负载实验和模型推理验证。

## 招聘样本与无障碍 · 2026-12-16

- 猎聘全国搜索前 40 条结果中核查 25 个详情页，筛出 21 条当前未显示暂停且包含明确 AI 工作的岗位。页面显示暂停的 2 条、缺少明确 AI 工作或详情不完整的 2 条未计入。元数据快照位于 research/job-samples-2026-12-16.json，报告与快照均为 21 行。
- 16 项关键词计数由职位正文提取，每岗每项最多一次。样本不是随机面板，与上轮岗位构成不同，差异只用于本次权重复核，不作市场同比结论。
- npm run check、build、smoke 通过。岗位页显示 21 条新样本，四类岗位权重每行仍为 100%，课程、题库、实验和离线功能保持有效。
- npm run a11y 通过。Chromium Pixel 7 视图完成键盘跳到主内容、搜索快捷键与焦点、语义地标、按钮和控件名称、图片 alt、重复 ID、横向溢出、Service Worker 断网重载及离线 Python；WebKit iPhone 13 视图完成相同结构检查、控件激活和在线 Python。
- WebKit 下 Playwright setOffline 连 Service Worker 缓存响应也会阻断，故 WebKit 未作离线通过结论。当前没有已连接的实体 iPhone/Android 或云真机，实体真机测试仍保留为待办。

## 内容审校与按需分包 · 2026-12-16

- `npm run check`：通过。11 章、133 节、133 个任务、310 道测验、24 项实验和 12 周路线完整；133 节详课、399 条用例对照和 387 组 Python 本机输出与预期一致。
- 内容审校：复核 TTFT、TPOT、P95 最近秩、Wilson 区间、宏/加权 F1、Agent 终态成功率与幂等补偿口径；修正“顺序反转”错字、两个 404 文档地址及过期项目说明。完整记录见 research/content-audit-2026-12-16.md。
- `npm run links`：联网检查 124 个唯一 HTTPS 地址，103 个正常响应、8 个站点限制、13 个连接暂无法验证、0 个确定失效。无法由脚本访问的地址未表述为已验证。
- `npm run build`：通过。主 JS 330.01 KB（gzip 116.00 KB），相比分包前 602.21 KB 降低约 45%；生成 11 个章节资源包，范围 0.39–41.46 KB。Vite 不再报告单包超过 500 KB。首页只请求主脚本；打开 8.1 深链时额外请求 performance 与 builder 两个章节依赖。
- `npm run smoke`、`npm run a11y`：通过。Chromium 桌面与 Android 视口、WebKit iPhone 视口、无障碍、离线重载和 Python 保持有效。
- 第 6、7、8 章 `npm run chapter`：分别通过 48、45、23 组断网示例，覆盖按需章节加载、旧记录、移动宽度、搜索和关联跳转。
- 离线全文搜索：通过。Chromium 断网后可搜索仅在详课正文出现的词组；搜索快速关闭再打开后仍能完成索引加载。

## GitHub Pages 公网验收 · 2026-12-16

- 仓库为公开仓库 `CrDym/ai-tester-roadmap`，站点为 <https://crdym.github.io/ai-tester-roadmap/>。仓库 Pages 来源已确认是 `GitHub Actions`，`Enforce HTTPS` 为开启且锁定状态。
- GitHub Actions 运行 [`49772974346`](https://github.com/CrDym/ai-tester-roadmap/actions/runs/49772974346) 通过：`build` 35 秒，`deploy` 10 秒，部署产物 5.8 MB。两条 Node.js 20 弃用提示来自官方 Actions，不影响本次成功。
- ego 浏览器公网检查：首页标题与主标题正常；`#lesson/6.14` 动态章节包加载成功且无失败请求；6.14 的“运行代码”输出 `5 answer > root`，与预期一致；搜索“轨迹追踪”返回 6.14。页面横向溢出为 0。
- Playwright 公网 390×844 检查：首页与 6.14 深链均无横向溢出。等待 Service Worker 就绪并重载后，页面由 `tester-https://crdym.github.io/ai-tester-roadmap/-119adff5c1b71728` 缓存控制；切换离线后重载仍显示 6.14 内容。浏览器记录失败请求数为 0。
- 公网部署使用默认域名，HTTPS 由 GitHub Pages 提供。GitHub Pages 不提供自定义响应头或内置访问统计；当前未接入第三方统计。

## V1.2 高优先级学习闭环 · 2026-12-18

- `npm run check`：通过。11 章、133 节、133 个任务、310 道测验、24 项实验、12 周基础排期、133 节详课、399 条用例对照和 387 组 Python 输出保持完整。
- `npm run build`：通过。TypeScript 与 Vite 构建成功，主脚本 350.84 KB（gzip 123.28 KB），仍按章节拆包并生成离线 Service Worker。
- `npm run smoke`：通过。新增验证包括：第一版记录迁移并保留旧键、损坏记录展示保护页且原值不被覆盖、显式重置后恢复使用、课程正确/错误答案写入复习时间、到期日期持久化、实验室 Python 草稿和输出跨页面及离线恢复、模拟面试回答跨刷新续练并保存完整一轮、路线诊断完成后修改每周时长。
- `npm run a11y`：通过。Chromium Pixel 7 与 WebKit iPhone 13 视口新增检查个性化路线、模拟面试、今日复习与数据备份页面；语义名称、键盘操作、横向溢出、在线 Python 和 Chromium 断网 Python 均通过。
- `npm run chapter -- 5`：通过。清理临时第二版键后读取真实第一版键，验证完成、收藏、笔记和原答案迁移；断网执行第 5 章 43 组示例，并核对表格、移动导航、搜索和课程关联。
- 上述验证使用临时浏览器上下文，不读取个人学习数据。实体 iPhone、Android 和云真机复验仍留在待办。
