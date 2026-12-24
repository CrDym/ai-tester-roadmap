<div align="center">
  <img src="public/logo.svg" alt="AI Tester logo" width="88" />

# AI Tester Roadmap

**面向 AI 测试工程师的系统化学习网站**

从软件测试、Python 自动化和大模型基础，到 RAG、Agent、AI 评测、性能、安全与测试平台，提供可运行、可验证、可离线使用的学习路径。

[在线体验](https://crdym.github.io/ai-tester-roadmap/) · [问题反馈](https://github.com/CrDym/ai-tester-roadmap/issues/new/choose) · [贡献指南](./CONTRIBUTING.md) · [招聘调研](./AI测试工程师招聘与技能树.md) · [更新日志](https://crdym.github.io/ai-tester-roadmap/#changelog)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-7c3aed?style=flat-square)](https://crdym.github.io/ai-tester-roadmap/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white&style=flat-square)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white&style=flat-square)](https://vite.dev/)
[![License MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=flat-square)](./LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/CrDym/ai-tester-roadmap?style=flat-square)](https://github.com/CrDym/ai-tester-roadmap/commits/main)

</div>

![AI Tester 学习概览，包含能力诊断、今日学习安排和更新日志入口](docs/screenshots/home.png)

<p align="center">
  <img src="docs/screenshots/lesson.png" alt="混合检索课程中的双路汇合图与推演练习" width="72%" />
  <img src="docs/screenshots/mobile-home.png" alt="移动端首页的续学、复习与配套实验推荐" width="24%" />
</p>

## 项目简介

**AI Tester Roadmap** 是一个面向 AI 测试岗位的静态学习站。课程围绕真实测试流程组织，按知识目标分为技术实验、系统推演和场景决策三类，每节包含场景、原理、类型专属练习、课后自测、面试参考、应用任务与学习笔记。

项目基于招聘样本和岗位技能拆解持续更新，支持全文搜索、岗位匹配、学习路线、模拟面试、浏览器内 Python 执行，以及 Service Worker 离线访问。所有核心能力都可以在不连接业务系统和真实模型的情况下完成体验。

## 核心功能

- **完整技能树**：11 个章节、133 节详课，覆盖 AI 测试岗位的核心能力。
- **分层课程类型**：71 节技术实验课、32 节系统推演课与 30 节场景决策课；非计算类概念不再强制配置 Python 实验。
- **按内容生成的图解**：32 节系统推演课使用 16 类知识图解，包括状态迁移、注意力权重、时序、任务依赖、Trace 瀑布、压力曲线、覆盖矩阵和预算分配，不再套用同一种步骤图。
- **按需实践**：71 节技术实验课提供 209 组浏览器可运行的 Python 示例和 213 条测试用例；系统推演课通过预测与解释验证理解，场景决策课通过书面论证与参考判断对照验证取舍。
- **面试参考**：133 节均关联公开面试题源，可直接作答并对照回答骨架与场景追问；直接题目和延伸关联会分别标注。
- **练习与评测**：310 道自测题、错题与间隔复习、可续练的模拟面试、岗位能力雷达。
- **实战实验**：24 项交互实验、参数演示和 3 个综合项目起步脚本。
- **个性化路线**：按岗位、每周投入和已掌握课程安排进度。11 题诊断提供补习建议，答对的章节可自行选择跳过或恢复。
- **转型入口**：传统功能、接口或自动化测试工程师可从接口契约、幻觉检测和 RAG 检索切入。
- **学习记录**：保存课程掌握、收藏、笔记、代码草稿、运行结果、面试回答、每日学习时长与项目步骤。
- **数据保护**：旧记录自动迁移，异常记录不会被空进度覆盖；备份包含导出时间、差异比较与到期提醒。
- **全文搜索**：按 ⌘ K 或 Ctrl K 搜索章节、知识点、测试案例和代码解析。
- **离线使用**：Service Worker 预缓存站点与 Python 运行环境，已访问和未访问章节均可离线打开。
- **响应式与无障碍**：适配桌面和移动端，提供键盘导航、主题切换、跳转主内容与语义化控件。

## 课程体系

| 模块           | 章节 | 内容                                                           |
| -------------- | ---: | -------------------------------------------------------------- |
| 测试基础       |    2 | 软件测试基础、Python 与自动化                                  |
| 大模型能力     |    2 | 大模型基础、大模型专项测试                                     |
| 知识库与 Agent |    2 | RAG 知识库测试、Agent 智能体测试                               |
| 质量与工程     |    5 | AI 评测体系、性能与成本、安全与合规、AI 辅助测试、高级技术方向 |
| 求职训练       |    - | 岗位匹配、模拟面试、学习路线与实战项目                         |

招聘样本、关键词统计和岗位权重说明见 [AI 测试工程师招聘与技能树](./AI测试工程师招聘与技能树.md) 与 [`research`](./research/README.md)。

## 技术栈

| 类别          | 技术                                            |
| ------------- | ----------------------------------------------- |
| 前端          | React 19、TypeScript、Vite 6                    |
| 样式与图标    | 原生 CSS、Lucide React                          |
| 浏览器 Python | Pyodide、Web Worker                             |
| 离线能力      | Service Worker、Cache Storage                   |
| 本地存储      | `localStorage`、JSON 导入导出                   |
| 自动化验证    | Node.js、Playwright Chromium、Playwright WebKit |
| 部署          | GitHub Actions、GitHub Pages                    |

## 快速开始

### 环境要求

- Node.js 22.22
- npm 10
- Python 3

### 本地开发

```bash
git clone git@github.com:CrDym/ai-tester-roadmap.git
cd ai-tester-roadmap
npm ci
npm run dev
```

`npm ci` 会执行 `prepare` 脚本，将 Pyodide 运行资源复制到 `public/python`。

### 生产构建与预览

```bash
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

打开 <http://127.0.0.1:4173/>。请通过 HTTP 服务访问站点，模块、Worker 和 Service Worker 不支持直接双击 HTML 文件运行。

## 质量验证

| 命令                   | 检查内容                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| `npm run check`        | 课程、路线、题库、实验、项目任务与 Python 示例输出                       |
| `npm run build`        | TypeScript 检查、Vite 生产构建与离线资源生成                             |
| `npm run links`        | 外部资料地址有效性分类                                                   |
| `npm run smoke`        | 迁移与异常保护、间隔复习、草稿、面试、路线诊断、备份、离线与 Python 回归 |
| `npm run chapter -- 6` | 指定章节的断网执行、移动宽度、旧记录与深链回归                           |
| `npm run a11y`         | Chromium Android 与 WebKit iPhone 视口下的无障碍、溢出与离线检查         |

首次运行浏览器测试前安装 Playwright 浏览器：

```bash
npx playwright install chromium webkit
```

运行浏览器测试前，请先启动 `4173` 端口的构建版预览。完整结果见 [TEST_REPORT.md](./TEST_REPORT.md)。当前自动化测试使用模拟移动视口，不等同于实体设备测试。

## 离线与本地数据

学习进度保存在当前浏览器的 `localStorage` 中，键名以 `tester-` 开头并带数据结构版本。当前为第二版，首次打开会自动迁移第一版记录，同时保留原键作为回退副本。数据不会上传到服务器，不同访客和不同设备之间相互隔离。

可在站点的「我的学习 → 数据备份」导出或导入 JSON 文件。更换设备、清理浏览器数据或更换访问地址前，请先导出备份。备份文件为明文，请勿保存密码或敏感信息。

若浏览器中的记录损坏或来自不兼容版本，网站会停止写入并提供原始内容下载，不会直接用空白进度覆盖。备份文件同时包含课程、笔记、复习安排、代码草稿、每日学习记录和模拟面试历史。

首次打开生产版时，浏览器会缓存站点代码与约 14 MB 的 Python 依赖。离线后仍可阅读、搜索和运行本地示例，外部资料与招聘网站需要网络连接。

## 部署

仓库通过 [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) 自动部署：

1. 推送到 `main` 或手动触发工作流。
2. 运行 `npm ci`、`npm run check` 和 `npm run build`。
3. 上传 `dist` 目录并部署到 `github-pages` 环境。
4. 站点发布到 <https://crdym.github.io/ai-tester-roadmap/>。

项目使用相对资源路径和 `#` 路由，可部署在 GitHub Pages 项目子路径下。仓库 Pages 来源需设置为 `GitHub Actions`。HTTPS 由 GitHub Pages 提供，离线缓存由站点 Service Worker 管理。

## 项目结构

```text
.
├── .github/workflows/       # GitHub Pages 自动部署
├── docs/screenshots/        # README 展示截图
├── public/                  # Logo、项目脚本与 Pyodide 资源
├── research/                # 招聘样本、统计口径与审校记录
├── src/
│   ├── foundations/         # 133 节详课、章节阅读器与章节数据
│   ├── course.txt           # 基础课程数据
│   ├── learning.ts          # 第二版记录、迁移、复习、活动与自适应路线
│   ├── practice.ts          # 题库、实验与模拟数据
│   ├── data.ts              # 学习路线、岗位与项目
│   └── main.tsx             # 应用入口与学习记录
├── check.mjs                # 内容与示例输出校验
├── smoke.mjs                # 全站浏览器回归
├── chapter-smoke.mjs        # 章节断网回归
├── a11y.mjs                 # 无障碍与移动视口测试
├── link-check.mjs           # 外部链接检查
└── TEST_REPORT.md           # 完整测试记录
```

## 项目文档

- [实施记录与阶段计划](./PLAN.md)
- [后续待办](./TODO.md)
- [内容规划](./CONTENT_PLAN.md)
- [测试报告](./TEST_REPORT.md)
- [版本记录](./CHANGELOG.md)
- [招聘样本说明](./research/README.md)
- [内容审校记录](./research/content-audit-2026-12-16.md)

## 参与贡献

欢迎[报告功能故障](https://github.com/CrDym/ai-tester-roadmap/issues/new?template=01-bug.yml)、[纠正课程或失效链接](https://github.com/CrDym/ai-tester-roadmap/issues/new?template=02-content.yml)，也可以[提出功能建议](https://github.com/CrDym/ai-tester-roadmap/issues/new?template=03-feature.yml)。请勿在公开反馈中上传学习备份或敏感数据。

想直接修改课程或代码？[贡献指南](./CONTRIBUTING.md)列出了相关文件、验证命令和 Pull Request 流程。

## 使用边界

- 课程实验使用合成数据、预录状态或本地计算，不连接真实大模型、企业知识库和业务系统。
- 岗位匹配分数用于辅助制定学习计划，不代表招聘录用结论。
- 自动测试覆盖桌面与模拟移动视口，实体 iPhone 和 Android 设备仍需单独验证。
- GitHub Pages 当前未接入访问统计，也未配置自定义响应头。

## License

本项目采用 [MIT 许可证](./LICENSE)。使用或分发本项目的副本或实质性部分时，请保留版权与许可声明。第三方依赖和引用资料遵循各自的授权条款。
