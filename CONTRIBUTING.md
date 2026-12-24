# 参与 AI Tester Roadmap

发现课程错误、遇到功能故障或有新想法，都可以参与。只反馈问题也很有帮助，无需搭建开发环境。

## 提交反馈

先搜索[已有 Issue](https://github.com/CrDym/ai-tester-roadmap/issues)。如果已有相同问题，请在原帖补充复现条件或参考资料。

| 反馈类型 | 最有帮助的信息 |
| --- | --- |
| [功能故障](https://github.com/CrDym/ai-tester-roadmap/issues/new?template=01-bug.yml) | 页面、复现步骤、实际与预期结果、浏览器和联网状态 |
| [课程纠错与失效链接](https://github.com/CrDym/ai-tester-roadmap/issues/new?template=02-content.yml) | 章节号或资料名称、错误位置、建议改法及公开依据 |
| [功能建议](https://github.com/CrDym/ai-tester-roadmap/issues/new?template=03-feature.yml) | 学习场景、遇到的困难、希望达到的效果 |

Issue 和 Pull Request 都是公开的。请用合成数据复现问题，遮挡截图里的个人信息。学习备份是明文文件，可能包含笔记、代码和面试回答，请勿上传。也请勿提交密钥、业务日志或企业内部题库。

## 修改代码或内容

小范围纠错可以直接提交 Pull Request。涉及课程结构、学习记录格式或较大交互调整时，建议先开 Issue 讨论影响范围。

1. [Fork 仓库](https://github.com/CrDym/ai-tester-roadmap/fork)，将自己的副本克隆到本地。
2. 从最新的 `main` 创建分支，例如 `git switch -c fix/lesson-5.6`。
3. 每次聚焦一个问题。只改文档时，在 GitHub 网页编辑并预览即可。

### 本地运行

使用 Node.js 22、npm 10 和 Python 3。在仓库根目录执行以下命令。

```bash
npm ci
npm run dev
```

打开终端打印的地址。`npm ci` 会自动准备 Pyodide 文件。请勿提交 `public/python/`、`dist/` 和 `output/` 中的生成文件。

### 按改动选择文件

| 要修改的内容 | 从这里开始 |
| --- | --- |
| 课程基础信息、任务、实验 | [course.txt](src/course.txt)、[tasks.txt](src/tasks.txt)、[practice.ts](src/practice.ts) |
| 详课、图解、面试参考 | [章节目录](src/foundations/)、[diagrams.ts](src/foundations/diagrams.ts)、[interview.ts](src/foundations/interview.ts) |
| 导航、页面和样式 | [main.tsx](src/main.tsx)、[style.css](src/style.css) |
| 学习进度、复习和数据迁移 | [learning.ts](src/learning.ts) |
| 岗位样本与统计口径 | [招聘调研说明](research/README.md) |

- **课程**　说明学习者如何验证结果。技术实验提供可重复的输入和输出，系统推演说明状态与因果关系，场景决策说明判断依据和可接受的取舍。
- **资料**　优先引用公开的一手资料并标注适用版本。面试题注明来源，区分原题与延伸练习。只提交有权分享的内容。
- **兼容性**　尽量保留课程 ID 和题目键。若记录格式变化，请说明旧记录如何读取或迁移，并补充回归用例。

## 验证改动

代码和课程改动先运行 `npm run check` 和 `npm run build`。仅修改文档时检查排版、链接和示例命令即可。

涉及浏览器交互时，首次运行前安装所需浏览器，再启动构建版预览。

```bash
npx playwright install chromium webkit
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

保持预览服务运行，在另一个终端按需执行以下命令。

| 改动 | 验证方式 |
| --- | --- |
| 导航、进度、备份或离线功能 | `npm run smoke` |
| 单章课程或阅读器 | `npm run chapter -- 5`，将 5 换成目标章节号 |
| 布局、移动端或键盘操作 | `npm run a11y`，注明使用模拟视口还是真机 |
| 外部资料 | `npm run links`，人工复核访问受限的地址 |

## 发起 Pull Request

推送到自己的 Fork，再向本仓库的 `main` 分支发起 Pull Request。说明改动原因、影响的页面或课程、已执行的验证和未验证的部分。有关联 Issue 时附上编号，界面调整可附脱敏的前后截图。面向学习者的变化请同步更新[站内日志](src/UpdatesPage.tsx)和[版本记录](CHANGELOG.md)。

提交贡献时，请确认你有权按本项目的 [MIT 许可证](LICENSE) 提供这些改动。第三方材料仍遵循其各自的授权条款。
