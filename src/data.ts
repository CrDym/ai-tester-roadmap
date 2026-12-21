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
export type Tool = {
  id: string;
  group: string;
  name: string;
  summary: string;
  when: string;
  quickStart: string;
  url: string;
};

export const toolGroups = [
  "自动化与接口",
  "LLM 与 RAG 评测",
  "Agent 与应用",
  "性能与可观测",
  "安全与模型基础",
] as const;

export const tools: Tool[] = [
  {
    id: "pytest",
    group: "自动化与接口",
    name: "Pytest",
    summary: "夹具、参数化、标记和插件体系，适合组织可重复运行的测试套件。",
    when: "把离线评测脚本、接口回归和规则计算整理成可按失败项单独重跑的自动化测试。",
    quickStart: "pip install pytest && pytest -q",
    url: "https://docs.pytest.org/en/stable/",
  },
  {
    id: "playwright",
    group: "自动化与接口",
    name: "Playwright Python",
    summary: "浏览器端到端测试、角色定位、网络拦截和 Trace 回放。",
    when: "测试流式聊天页面、文件上传、登录态和关键交互，并用 Trace 定位偶发失败。",
    quickStart: "pip install pytest-playwright && playwright install chromium",
    url: "https://playwright.dev/python/docs/intro",
  },
  {
    id: "schemathesis",
    group: "自动化与接口",
    name: "Schemathesis",
    summary: "从 OpenAPI 或 GraphQL 规范自动生成属性测试、边界请求和异常输入。",
    when: "模型网关、评测平台或工具服务刚上线时，快速发现 500、契约违约和状态码错误。",
    quickStart:
      "pip install schemathesis && st run openapi.json --url http://localhost:8000",
    url: "https://schemathesis.readthedocs.io/en/stable/",
  },
  {
    id: "hypothesis",
    group: "自动化与接口",
    name: "Hypothesis",
    summary: "基于属性生成输入，自动缩小失败样例并保存回归案例。",
    when: "验证 Token 预算、切片长度、金额精度或排序规则，减少手写边界样例的遗漏。",
    quickStart: "pip install hypothesis",
    url: "https://hypothesis.readthedocs.io/en/latest/",
  },
  {
    id: "jsonschema",
    group: "自动化与接口",
    name: "jsonschema",
    summary: "按 JSON Schema 校验必填字段、类型、范围、格式和额外字段。",
    when: "模型返回结构化 JSON 时先做 Schema 验收，再检查业务事实和金额等关键结果。",
    quickStart: "pip install jsonschema",
    url: "https://python-jsonschema.readthedocs.io/en/stable/",
  },
  {
    id: "allure",
    group: "自动化与接口",
    name: "Allure Report",
    summary: "汇总自动化步骤、请求响应、截图和失败附件，生成可追溯报告。",
    when: "测试失败后需要让开发直接看到输入、证据和复现步骤，而不只是看一个退出码。",
    quickStart:
      "pip install allure-pytest && pytest --alluredir=allure-results",
    url: "https://allurereport.org/docs/",
  },
  {
    id: "promptfoo",
    group: "LLM 与 RAG 评测",
    name: "Promptfoo",
    summary: "用声明式配置比较模型、提示词和参数，支持断言、评分与 CI 门禁。",
    when: "做模型或提示词矩阵对比，保存失败样例，并在版本发布前自动判定是否回退。",
    quickStart: "npx promptfoo@latest init",
    url: "https://www.promptfoo.dev/docs/intro/",
  },
  {
    id: "deepeval",
    group: "LLM 与 RAG 评测",
    name: "DeepEval",
    summary: "把事实性、相关性、任务完成度等指标写成可重跑的 LLM 测试。",
    when: "需要把开放题、客服回答或 Agent 任务转成可回归的评测用例和分数。",
    quickStart: "pip install -U deepeval",
    url: "https://deepeval.com/docs/getting-started",
  },
  {
    id: "ragas",
    group: "LLM 与 RAG 评测",
    name: "Ragas",
    summary: "面向检索增强生成的证据召回、上下文精度、忠实度和回答相关性指标。",
    when: "回答出错时拆分检查资料有没有召回、上下文是否够、生成是否忠于证据。",
    quickStart: "pip install ragas",
    url: "https://docs.ragas.io/en/stable/",
  },
  {
    id: "langfuse",
    group: "LLM 与 RAG 评测",
    name: "Langfuse",
    summary: "记录 LLM Trace、模型输入输出、检索步骤、评分、延迟和费用。",
    when: "线上分数下降时，按 Trace 回放一次真实调用，判断问题出在检索、生成还是工具。",
    quickStart: "pip install langfuse",
    url: "https://langfuse.com/docs",
  },
  {
    id: "langgraph",
    group: "Agent 与应用",
    name: "LangGraph",
    summary: "用状态图组织多步骤 Agent，显式定义分支、循环、检查点和退出条件。",
    when: "搭建需要工具调用、状态保存和失败恢复的 Agent，并固定中间状态做回放测试。",
    quickStart: "pip install -U langgraph",
    url: "https://docs.langchain.com/oss/python/langgraph/overview",
  },
  {
    id: "mcp-inspector",
    group: "Agent 与应用",
    name: "MCP Inspector",
    summary: "交互查看和调用 MCP Server 的工具、资源、提示词与错误响应。",
    when: "验证 tools/list 契约、tools/call 参数、权限边界和错误结构，不先写整套客户端。",
    quickStart: "npx @modelcontextprotocol/inspector",
    url: "https://github.com/modelcontextprotocol/inspector",
  },
  {
    id: "mcp-spec",
    group: "Agent 与应用",
    name: "MCP 规范",
    summary: "工具发现、调用、资源、能力协商和 JSON-RPC 错误结构的协议依据。",
    when: "检查 MCP 服务升级后是否兼容，以及工具参数、返回值和错误是否遵守契约。",
    quickStart: "tools/list → tools/call → isError",
    url: "https://github.com/modelcontextprotocol/modelcontextprotocol",
  },
  {
    id: "fastapi",
    group: "Agent 与应用",
    name: "FastAPI",
    summary:
      "带类型校验和 OpenAPI 文档的 Python API，适合承载评测任务和工具服务。",
    when: "提交长评测任务后返回 task_id 与状态查询，让页面刷新或关闭后仍能恢复结果。",
    quickStart: 'pip install "fastapi[standard]" && fastapi dev main.py',
    url: "https://fastapi.tiangolo.com/zh/",
  },
  {
    id: "dify",
    group: "Agent 与应用",
    name: "Dify",
    summary: "可视化搭建 LLM 应用、知识库和工作流，便于快速验证产品链路。",
    when: "需要快速搭一个 RAG 或客服原型，观察知识库更新、引用来源和工具调用行为。",
    quickStart:
      "git clone https://github.com/langgenius/dify.git && cd dify/docker && cp .env.example .env && docker compose up -d",
    url: "https://docs.dify.ai/",
  },
  {
    id: "k6",
    group: "性能与可观测",
    name: "Grafana k6",
    summary: "脚本化压测、并发阶段、阈值断言和 CI 性能门禁。",
    when: "测试流式或异步接口的并发能力、Tail Latency 和错误率，并设置 P95 发布阈值。",
    quickStart: "docker run --rm -i grafana/k6 run - < load.js",
    url: "https://grafana.com/docs/k6/latest/",
  },
  {
    id: "locust",
    group: "性能与可观测",
    name: "Locust",
    summary: "用 Python 描述用户行为，支持分布式压测和实时吞吐指标。",
    when: "团队已有 Python 请求逻辑，需要复用业务动作模拟并发用户和容量变化。",
    quickStart: "pip install locust && locust -f locustfile.py",
    url: "https://docs.locust.io/en/stable/",
  },
  {
    id: "opentelemetry",
    group: "性能与可观测",
    name: "OpenTelemetry",
    summary: "统一采集 traces、metrics、logs，并关联模型、检索和工具调用。",
    when: "回答变慢时，把一次请求重建为时间线，判断时间花在排队、检索、生成还是校验。",
    quickStart: "pip install opentelemetry-sdk",
    url: "https://opentelemetry.io/docs/",
  },
  {
    id: "garak",
    group: "安全与模型基础",
    name: "NVIDIA Garak",
    summary: "针对提示注入、越狱、数据泄露和有害输出的 LLM 漏洞扫描器。",
    when: "上线前做红队扫描，并把可复现的高风险探针加入固定安全回归集。",
    quickStart: "pip install -U garak && garak --list_probes",
    url: "https://github.com/NVIDIA/garak",
  },
  {
    id: "owasp-genai",
    group: "安全与模型基础",
    name: "OWASP GenAI Security",
    summary: "生成式 AI 的 LLM Top 10 风险清单、案例和缓解建议。",
    when: "设计安全测试范围与发布门禁，避免只测功能而遗漏提示注入、数据泄露和工具越权。",
    quickStart: "从 LLM01 提示注入开始建测试清单",
    url: "https://genai.owasp.org/llm-top-10/",
  },
  {
    id: "pytorch",
    group: "安全与模型基础",
    name: "PyTorch",
    summary: "张量计算、推理模式和训练/评估切换，是模型行为测试的基础。",
    when: "检查 eval/no_grad、CPU/GPU 差异、量化影响以及图像或文本预处理是否改变。",
    quickStart: "pip install torch",
    url: "https://pytorch.org/docs/stable/",
  },
];

export const toolRoutes = [
  ["测 UI 与流式页面", "playwright"],
  ["测接口契约", "schemathesis"],
  ["测模型版本", "promptfoo"],
  ["测 RAG 链路", "ragas"],
  ["测 Agent / MCP", "mcp-inspector"],
  ["测性能与容量", "k6"],
  ["测安全与红队", "garak"],
] as const;

export const toolStacks = [
  {
    title: "模型发布回归",
    tools: ["promptfoo", "deepeval", "langfuse"],
    output: "输出模型矩阵、回退题和调用 Trace，决定是否放行。",
  },
  {
    title: "RAG 证据链排查",
    tools: ["ragas", "langfuse", "jsonschema"],
    output: "拆开检查召回、上下文、忠实度、结构化输出和真实 Trace。",
  },
  {
    title: "Agent 与 MCP 验收",
    tools: ["mcp-inspector", "fastapi", "opentelemetry"],
    output: "验证工具契约、任务状态和每一步调用耗时与副作用。",
  },
] as const;

export const chapterToolIds = [
  ["pytest", "playwright"],
  ["pytest", "playwright", "fastapi"],
  ["dify", "langgraph"],
  ["deepeval", "promptfoo"],
  ["ragas", "dify"],
  ["langgraph", "mcp-spec"],
  ["ragas", "deepeval", "langfuse"],
  ["locust"],
  ["mcp-spec", "langfuse"],
  ["playwright", "promptfoo"],
  ["fastapi", "pytorch"],
] as const;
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
