# AI Tester · AI 测试工程师成长之路

静态学习站，React + TypeScript + Vite。内容来自本项目 2026-12-16 更新的招聘调研和编写的教学案例。直接进入首页点「开始学习」，也可以从技能树选择某个模块。搜索快捷键为 ⌘ K 或 Ctrl K。

## 打开与部署

- 预览地址为 http://127.0.0.1:4173/ 。本地服务关闭后，在当前项目运行 `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`。
- 如仅有压缩包，先解压，在解压目录执行 `python3 -m http.server 4173 --bind 127.0.0.1`，访问上述地址。不要双击 HTML，模块、Worker 等功能需要 HTTP 环境。
- 公开仓库为 <https://github.com/CrDym/ai-tester-roadmap>，站点由 `.github/workflows/deploy-pages.yml` 在每次推送 `main` 后自动构建并部署到 GitHub Pages。公网地址为 <https://crdym.github.io/ai-tester-roadmap/>。
- GitHub Pages 项目站点使用相对资源路径和 `#` 路由，不需要 SPA 回退规则。仓库 Pages 来源需保持为 `GitHub Actions`，并在 Pages 设置中启用 `Enforce HTTPS`。GitHub Pages 不提供可编辑的响应头或内置访问统计；当前由 Service Worker 管理离线缓存，访问统计未接入。
- 首次打开生产版时浏览器缓存站点及约 14 MB 的 Python 依赖。缓存完成后可断网刷新，外部文档与招聘网站仍需网络。若版本没有更新，关闭全部本站标签页后重开。开发模式不注册离线缓存。

## 学习与数据

- 课程共 11 章 133 节，全部已升级为详课。每节有场景、依据、四步流程、测试表、逐课 Python 样例、面试追问、动手任务、延伸资料与笔记。
- 310 道二选一自测含 133 道场景、133 道概念辨识、44 道补充题。面试库复用 133 道课程场景，模拟面试每轮随机 5 道，自行比对参考答案。13 项参数演示使用预设样本或公式，11 个可编辑 Python 示例运行在 Pyodide Worker，不接真实模型。只运行可信代码，25 秒超时。代码编辑和模拟面试草稿不持久化。
- 课程和实验需手动标记完成。正确率按已答题目的最近结果计算。雷达图展示分组完成率与岗位参考轮廓，匹配分按各章完成率加权，权重由本站设定。
- 学习进度、收藏、笔记、最近作答、项目步骤和主题保存在当前浏览器的 localStorage。打开「我的学习 → 数据备份」导出。导入会校验并询问是否覆盖。更换地址、端口、设备或清空站点数据前先导出。备份为明文，请勿写入敏感数据。

## 开发与复验

使用 Node 22.22、npm 10 和 Python 3 验证。新环境先运行 npm ci，prepare 会从本地依赖复制 Pyodide 文件。运行 npm run dev 开发，npm run check 校验课程、路线、题库、实验和 Python 示例，npm run links 复核外部资料链接，npm run build 生成 dist。启动上述预览服务，安装 Playwright Chromium 与 WebKit 后运行 npm run smoke 和 npm run a11y。a11y 使用 Android/iPhone 视口与浏览器内核，不等同于实体真机。截图在 output/playwright，浏览器验证使用独立临时上下文。

课程文件 src/course.txt 每行依次为标题、问题、正确项、干扰项、解释，以竖线分隔。src/tasks.txt 按同一顺序记录练习。src/deep.ts 记录重点课扩展，src/practice.ts 保存题库与实验，src/data.ts 管理路径、岗位、项目和资源。增删或改变章节顺序前需迁移课程编号和备份数据。首页机器人与图标为本项目 SVG 插画及 Lucide 图标。

## V1.1 第一批 · 第 3 章

[进入大模型基础](http://127.0.0.1:4173/#courses/3) 或访问站点的 #lesson/3.1。第 3 章的 12 节已扩写，另有 4.2、6.3 的分步解析。第 3 章内容在 src/foundations/core.ts，其余章节分别保存在基础、专项、RAG、Agent、评测、性能、安全、辅助和高级章节文件中，由 src/foundations/model.ts 按稳定课程 ID 动态加载。每节包含可切换的预设样例与输出。点击「运行代码」在本机执行。输出对比只针对当前预设，修改程序后可自行解释差异。编辑内容在离开或切换时重置，想保留的内容可写入笔记。代码运行不提交到模型服务。章节内练习不改变原实验室计数。

新增命令 npm run chapter 用临时 Chromium 上下文检查第 3 章。先启动 4173 端口的构建版预览。运行时会在临时上下文写入模拟旧记录，再断网验证。详情见 TEST_REPORT.md。

## V1.1 第二批 · 第 4 章

[进入大模型专项测试](http://127.0.0.1:4173/#courses/4)。从 4.1 到 4.15 可以切换 48 组 Python 样例，查看 45 条输入、预期和风险对照。课内程序使用合成数据和预先判定的标签，演示统计、定位和验收方法。它们没有自动核实外部事实，也不发送真实模型请求。学习时先根据用例预测结果，再运行程序，最后在笔记中说明哪些错误需要人工复核。

课程数据位于 src/foundations/special.ts，4.2 复用了 src/deep.ts 中的原有案例。新课通过 src/foundations/model.ts 与阅读器关联。启动预览后用 npm run chapter -- 4 验证本批，npm run chapter -- 3 验证上批，npm run smoke 验证通用流程。

## V1.1 第三批 · 第 5 章
[进入 RAG 课程](http://127.0.0.1:4173/#courses/5)。14 节课的内容在 src/foundations/rag.ts，原 5.3 解析保留。用 npm run chapter -- 5 做浏览器验证。5.14 用预录数据练习复核 Ragas 指标，无需 API 或外部模型。

## V1.1 第四批 · 第 6 章
[进入 Agent 测试课程](http://127.0.0.1:4173/#courses/6)。16 节课位于 src/foundations/agent.ts，48 组样例覆盖计划、工具、记忆、容错、追踪和版本回放。所有服务与故障均为本地模拟，可用 npm run chapter -- 6 验证券据、断网执行和移动端布局。

## V1.1 第五批 · 第 7 章
[进入 AI 评测体系](http://127.0.0.1:4173/#courses/7)。15 节课位于 src/foundations/evaluation.ts，45 组样例覆盖指标、标注、统计区间、裁判偏差、因子对照和发布门禁。样例使用合成标签与预录结果，可运行 npm run chapter -- 7 验证离线执行。

## V1.1 第六批 · 全站详课完成
剩余 61 节分布在第 1、2、8、9、10、11 章。测试与 Python 基础位于 src/foundations/basics.ts，性能和安全位于 performance.ts、safety.ts，AI 辅助与高级方向位于 assistance.ts、advanced.ts。可分别运行 npm run chapter -- 1、2、8、9、10、11 做断网浏览器验证。

## 招聘刷新与无障碍
2026-12-16 更新招聘样本与岗位权重，原始元数据和统计口径在 research 目录，阅读版在《AI测试工程师招聘与技能树.md》。`npm run a11y` 检查 Chromium Android 与 WebKit iPhone 视口下的无障碍、横向溢出和本地 Python；Chromium 还验证 Service Worker 断网重载。实体设备测试仍需后续连接真机或云真机。

## 内容审校、链接与按需分包
内容审校记录见 research/content-audit-2026-12-16.md。`npm run links` 把确定失效、站点访问限制和连接异常分开统计；当前 0 个确定失效。阅读器打开某节课时只加载对应章节资源，打开搜索后后台载入全部详课索引；Service Worker 仍预缓存所有章节，因此未访问章节也可断网打开。生产构建主 JS 为 330.01 KB，章节包为 0.39–41.46 KB。
