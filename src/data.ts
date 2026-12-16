import raw from "./course.txt?raw";
export const chapters = raw
  .trim()
  .slice(1)
  .split("\n#")
  .map((block, c) => {
    const [head, ...lines] = block.split("\n"),
      [name, desc] = head.split("|");
    const items = lines.map((line, i) => {
      const [title, q, a, b, why] = line.split("|");
      return { id: c + 1 + "." + (i + 1), c, i, title, q, a, b, why };
    });
    return { name, desc, items, c, p: c < 7 ? 0 : c < 10 ? 1 : 2 };
  });
export type Lesson = (typeof lessons)[number];
export const lessons = chapters.flatMap((c) => c.items);
export const roles = ["AI 应用测试", "大模型评测", "AI 测试开发", "算法测试"];
export const weights = [
  [6, 12, 8, 15, 12, 16, 13, 8, 7, 2, 1],
  [5, 10, 9, 16, 9, 8, 22, 8, 7, 2, 4],
  [6, 21, 5, 7, 7, 11, 15, 10, 4, 8, 6],
  [5, 15, 9, 10, 3, 4, 15, 10, 5, 2, 22],
];
export const weeks = [
  "业务测试与风险",
  "Python 自动化",
  "模型原理与调用",
  "大模型质量",
  "知识库检索",
  "RAG 评测与数据",
  "Agent 执行",
  "Agent 与评测体系",
  "性能与容量",
  "安全与隐私",
  "AI 辅助研发",
  "平台与综合实战",
];
export const schedule = [
  chapters[0].items,
  chapters[1].items,
  chapters[2].items,
  chapters[3].items,
  chapters[4].items.slice(0, 8),
  [...chapters[4].items.slice(8), ...chapters[6].items.slice(0, 5)],
  chapters[5].items.slice(0, 10),
  [...chapters[5].items.slice(10), ...chapters[6].items.slice(5)],
  ...chapters.slice(7).map((c) => c.items),
];
export const tools = [
  ["测试工程", "Pytest", "参数化和夹具", "docs.pytest.org"],
  ["测试工程", "Playwright", "UI 自动化", "playwright.dev/python/"],
  ["测试工程", "Locust", "性能压测", "docs.locust.io"],
  ["测试工程", "FastAPI", "评测服务", "fastapi.tiangolo.com/zh/"],
  ["模型应用", "Dify", "知识库搭建", "docs.dify.ai"],
  [
    "模型应用",
    "LangGraph",
    "状态图与 Agent",
    "docs.langchain.com/oss/python/langgraph/overview",
  ],
  ["模型应用", "MCP", "工具接口规范", "modelcontextprotocol.io"],
  ["模型应用", "PyTorch", "推理与张量", "pytorch.org/docs/stable/"],
  ["评测", "RAGAS", "检索评测", "docs.ragas.io"],
  ["评测", "DeepEval", "模型评测框架", "github.com/confident-ai/deepeval"],
  ["评测", "Langfuse", "调用链分析", "github.com/langfuse/langfuse"],
  ["评测", "Promptfoo", "提示词对比", "www.promptfoo.dev/docs/intro/"],
];
export const projects = [
  [
    "大模型自动化评测平台",
    "比较两个客服模型，找出平均分提高时仍然退步的场景。",
    "用 JSONL 编写 30 条样本，含事实、无答案、格式约束各 10 条",
    "用 Python 读取两份模拟响应，分别校验结构和事实，保存输入、版本与得分",
    "盲评 10 条开放题，记录机器与人工的分歧和裁决",
    "交付可重跑命令和分组报告，列出所有由对变错的样本及发布建议",
  ],
  [
    "企业知识库回归",
    "验证售后政策换版后，检索和回答是否同时生效。",
    "准备新旧政策各 5 份，标出文档 ID、日期和适用范围",
    "为 20 个问题指定标准证据，另设 5 个无答案问题",
    "对比 K=3 和 K=5，分别统计召回、引用和拒答表现",
    "提交检索日志和失败清单，复现并修复至少一次旧版误引用",
  ],
  [
    "订单 Agent 验收",
    "在模拟账本里验证“未发货才退款”，禁止连接真实支付服务。",
    "建立已发货、未发货、已退、无权限四个初始状态",
    "记录每步工具名和参数，模拟写入成功但响应超时",
    "回放每条轨迹三次，核对授权、最终余额和重复记录",
    "提交状态图、独立断言和报告，重复退款或越权必须阻断发布",
  ],
];
