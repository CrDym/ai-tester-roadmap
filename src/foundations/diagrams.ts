export type Tone = "normal" | "warning" | "danger" | "success";

export type DiagramStep = {
  label: string;
  detail: string;
  tone?: Tone;
};

export type TransitionRow = {
  from: string;
  event: string;
  to: string;
  detail: string;
  tone?: Tone;
};

export type DiagramSpec =
  | {
      kind: "state";
      title: string;
      rows: TransitionRow[];
      note: string;
    }
  | {
      kind: "pipeline";
      title: string;
      steps: DiagramStep[];
      note: string;
    }
  | {
      kind: "layers";
      title: string;
      layers: DiagramStep[];
      note: string;
    }
  | {
      kind: "tree";
      title: string;
      root: DiagramStep;
      branches: (DiagramStep & { children?: string[] })[];
      note: string;
    }
  | {
      kind: "compare";
      title: string;
      left: { label: string; items: string[] };
      right: { label: string; items: string[] };
      verdict: string;
      note: string;
    }
  | {
      kind: "parallel";
      title: string;
      branches: { label: string; items: string[] }[];
      merge: DiagramStep;
      note: string;
    }
  | {
      kind: "budget";
      title: string;
      segments: {
        label: string;
        amount: number;
        detail: string;
        tone?: Tone;
      }[];
      note: string;
    }
  | {
      kind: "chunks";
      title: string;
      chunks: { label: string; detail: string; overlap?: boolean }[];
      note: string;
    }
  | {
      kind: "sequence";
      title: string;
      actors: string[];
      messages: (DiagramStep & { from: string; to: string })[];
      note: string;
    }
  | {
      kind: "weights";
      title: string;
      tokens: { label: string; weight: number; focus?: boolean }[];
      note: string;
    }
  | {
      kind: "matrix";
      title: string;
      rows: string[];
      columns: string[];
      marks: number[][];
      legend: string[];
      note: string;
    }
  | {
      kind: "curve";
      title: string;
      stages: string[];
      series: { label: string; points: number[]; tone?: Tone }[];
      note: string;
    }
  | {
      kind: "trace";
      title: string;
      spans: (DiagramStep & { start: number; end: number; depth: number })[];
      note: string;
    }
  | {
      kind: "loop";
      title: string;
      steps: DiagramStep[];
      exits: string[];
      note: string;
    }
  | {
      kind: "hub";
      title: string;
      center: DiagramStep;
      nodes: DiagramStep[];
      note: string;
    }
  | {
      kind: "positions";
      title: string;
      zones: DiagramStep[];
      note: string;
    };

const diagrams: Record<string, DiagramSpec> = {
  "1.3": {
    kind: "state",
    title: "订单状态迁移",
    rows: [
      {
        from: "待支付",
        event: "支付成功",
        to: "已支付",
        detail: "订单变为已支付，同时写入一笔资金入账。",
      },
      {
        from: "待支付",
        event: "用户取消",
        to: "已取消",
        detail: "订单关闭，不应产生扣款。",
      },
      {
        from: "已支付",
        event: "申请取消 / 退款",
        to: "已取消",
        detail: "订单取消，资金按退款流程退回，并核对账本。",
      },
      {
        from: "已取消",
        event: "迟到的支付回调",
        to: "保持已取消",
        detail: "非法迁移。拒绝改回已支付；若已扣款则退款，并保留账本证据。",
        tone: "danger",
      },
    ],
    note: "节点是业务状态，箭头上的文字是触发事件。非法事件也要定义拒绝或补偿行为。",
  },
  "1.5": {
    kind: "layers",
    title: "测试分层",
    layers: [
      {
        label: "用户旅程层",
        detail: "少量关键端到端场景，验证页面、服务和业务结果是否真正贯通。",
      },
      {
        label: "服务交互层",
        detail: "接口契约、数据完整性、依赖与权限，定位比界面层快。",
      },
      {
        label: "规则计算层",
        detail: "纯计算和组合覆盖成本最低，80 种结算组合应尽量在这一层验证。",
        tone: "success",
      },
    ],
    note: "越往下反馈越快、定位越准；越往上越接近真实用户，但维护成本更高。",
  },
  "3.1": {
    kind: "weights",
    title: "“后者”在回看谁",
    tokens: [
      { label: "小王", weight: 18 },
      { label: "把故障单", weight: 12 },
      { label: "转给", weight: 16 },
      { label: "小李", weight: 54, focus: true },
      { label: "后者", weight: 82, focus: true },
    ],
    note: "当前位置“后者”用 Query 匹配各位置的 Key，再按权重取出 Value。交换人名后，权重应转向新的接收人。",
  },
  "3.8": {
    kind: "compare",
    title: "交换 Few-shot 示例顺序",
    left: {
      label: "顺序 A→B",
      items: [
        "示例：标签 A、标签 B，再接测试题",
        "模型可能受最后一个示例影响",
        "单次答对无法区分理解与位置偏差",
      ],
    },
    right: {
      label: "顺序 B→A",
      items: [
        "只交换示例顺序，题目与模型保持一致",
        "按题目 ID 对比两组预测",
        "分别统计翻转数和准确率",
      ],
    },
    verdict: "同一题、同一模型、同一采样配置，只改示例顺序。",
    note: "示例不得进入验收集，避免答案泄漏；再和 Zero-shot 基线比较。",
  },
  "4.4": {
    kind: "state",
    title: "多轮槽位怎样更新",
    rows: [
      {
        from: "第 1 轮",
        event: "选择北京",
        to: "城市：北京",
        detail: "建立城市槽位，同时保留日期等已确认信息。",
      },
      {
        from: "城市：北京",
        event: "第 2 轮改上海",
        to: "城市：上海",
        detail: "只覆盖城市字段，原来确认的日期不能丢失。",
      },
      {
        from: "城市：上海",
        event: "补充日期",
        to: "完整订票槽位",
        detail: "写入新字段，并核对城市没有回退到北京。",
      },
    ],
    note: "多轮对话不是只看最后一句回复，而是维护一组会随轮次变化的槽位。",
  },
  "4.8": {
    kind: "positions",
    title: "同一事实放在不同位置",
    zones: [
      {
        label: "开头",
        detail: "关键条款放在长文开头，记录是否被正确引用。",
      },
      {
        label: "中间",
        detail: "同一事实移到中段，测是否被忽略，这是最常见的长文风险区。",
        tone: "warning",
      },
      {
        label: "结尾",
        detail: "放在末尾时更接近问题，但仍要防止近因偏差。",
      },
    ],
    note: "固定语料长度、干扰文本和问题，只移动同一事实的位置；先确认输入没有超窗。",
  },
  "4.15": {
    kind: "compare",
    title: "固定基准与线上流量",
    left: {
      label: "固定基准集",
      items: [
        "题目、模型版本与评分器保持不变",
        "回放后比较同一批题的能力变化",
        "用于发现模型、提示词或索引退步",
      ],
    },
    right: {
      label: "滚动线上流量",
      items: [
        "持续覆盖新需求与用户构成变化",
        "观察题型、领域和输入长度分布",
        "用于发现新风险和流量漂移",
      ],
    },
    verdict: "本月均分下降时，同时回放固定集并比较流量分布。",
    note: "固定集说明能力有没有变，滚动集说明用户和问题有没有变。",
  },
  "5.1": {
    kind: "pipeline",
    title: "RAG 证据链",
    steps: [
      {
        label: "建库",
        detail: "确认 P2 新政策的正文和生效日进入索引。",
      },
      {
        label: "初检",
        detail: "检查候选列表里是否有 P2，先确认证据被找回。",
      },
      {
        label: "拼接",
        detail: "看最终送入模型的上下文是否仍保留“14 天”。",
      },
      {
        label: "生成",
        detail: "回答仍答 7 天时，检查模型是否忽略已提供证据。",
      },
    ],
    note: "沿 P2 文档 ID 追踪每一跳；资料在库里，不代表模型真的看到了。",
  },
  "5.2": {
    kind: "chunks",
    title: "文档切片与重叠",
    chunks: [
      {
        label: "标题与范围",
        detail: "保留章节路径，避免片段失去上下文。",
      },
      {
        label: "退货条件",
        detail: "与例外条款保留重叠，跨段问题才不会断证据。",
        overlap: true,
      },
      {
        label: "例外条款",
        detail: "和前一片段重叠几行，同时保留原文位置。",
        overlap: true,
      },
      {
        label: "免责说明",
        detail: "每块记录文档 ID、版本和起止位置。",
      },
    ],
    note: "切片太短会丢前提，太长会引入噪声。用跨段落问题验证完整性。",
  },
  "5.6": {
    kind: "parallel",
    title: "混合检索两路汇合",
    branches: [
      {
        label: "词法检索",
        items: ["错误码、SKU、专有名词", "精确标识不容易被改写"],
      },
      {
        label: "向量检索",
        items: ["自然语言近似表达", "能找回字面不同的语义结果"],
      },
    ],
    merge: {
      label: "融合与重排",
      detail: "保留两路原始排名，再按权重或倒数排名融合。",
    },
    note: "分别评估单路和融合结果，防止精确错误码被语义候选淹没。",
  },
  "5.8": {
    kind: "compare",
    title: "重排前后排名变化",
    left: {
      label: "重排前 · 第 8 位",
      items: [
        "正确文档已经在候选池中",
        "初检只按粗粒度相似度排序",
        "长文可能尚未被充分比较",
      ],
    },
    right: {
      label: "重排后 · 前 3 位",
      items: [
        "按问题与片段做细粒度打分",
        "仍需检查关键句有没有被截断",
        "记录重排前后名次与分数",
      ],
    },
    verdict: "重排只处理已有候选，不会把没召回的文档变出来。",
    note: "掉出前 K 时，先查重排输入、片段裁剪和打分，再判断模型生成。",
  },
  "5.9": {
    kind: "budget",
    title: "提示预算分配",
    segments: [
      {
        label: "系统模板",
        amount: 20,
        detail: "角色、输出格式和安全约束占固定预算。",
      },
      {
        label: "文档 A",
        amount: 30,
        detail: "重排第一，优先完整保留。",
        tone: "success",
      },
      {
        label: "文档 B",
        amount: 25,
        detail: "补充证据，必要时压缩。",
      },
      {
        label: "文档 C",
        amount: 10,
        detail: "次要参考，可截断或删除。",
      },
      {
        label: "输出预留",
        amount: 15,
        detail: "给最终回答和结构化字段留空间。",
      },
    ],
    note: "先扣除模板与输出预算，再按排序装入文档；装不下时不能静默丢掉关键句。",
  },
  "6.1": {
    kind: "tree",
    title: "任务依赖顺序",
    root: {
      label: "目标：先查库存，再预约",
      detail: "计划不是步骤清单，而是带前置条件的有向依赖关系。",
    },
    branches: [
      {
        label: "① 查询库存",
        detail: "只读操作，可以先执行。",
      },
      {
        label: "② 判断是否可预约",
        detail: "依赖库存结果，不能提前跳过。",
      },
      {
        label: "③ 创建预约",
        detail: "有业务副作用，必须满足前置条件并明确终止出口。",
        tone: "warning",
      },
    ],
    note: "只读步骤有时可交换，写操作只能在前置条件满足后执行。",
  },
  "6.2": {
    kind: "tree",
    title: "库存条件分支",
    root: {
      label: "用户下单",
      detail: "每个条件的两侧都要断言下一节点和副作用。",
    },
    branches: [
      {
        label: "库存充足",
        detail: "进入正常下单分支，扣减库存。",
        tone: "success",
      },
      {
        label: "库存刚好够",
        detail: "进入同一正常分支，库存归零，边界不能超卖。",
        tone: "warning",
      },
      {
        label: "库存不足",
        detail: "进入补货分支，确认没有误扣库存或创建订单。",
      },
    ],
    note: "覆盖条件两侧和边界，并检查未选择的分支没有产生副作用。",
  },
  "6.3": {
    kind: "sequence",
    title: "一次工具调用",
    actors: ["用户", "Agent", "支付服务"],
    messages: [
      {
        from: "用户",
        to: "Agent",
        label: "已发货还能退款吗？",
        detail: "用户目标进入对话。",
      },
      {
        from: "Agent",
        to: "Agent",
        label: "选择退款工具",
        detail: "模型生成工具名和参数。",
      },
      {
        from: "Agent",
        to: "支付服务",
        label: "refund(order_id)",
        detail: "宿主校验参数和授权后执行。",
        tone: "warning",
      },
      {
        from: "支付服务",
        to: "Agent",
        label: "拒绝：订单已发货",
        detail: "返回业务错误，不产生退款副作用。",
        tone: "danger",
      },
      {
        from: "Agent",
        to: "用户",
        label: "说明不能退款",
        detail: "最终回复和真实业务状态分别断言。",
      },
    ],
    note: "服务拒绝了错误动作，仍然要记录一次错误工具调用，不能算全部通过。",
  },
  "6.5": {
    kind: "sequence",
    title: "MCP 工具契约",
    actors: ["MCP Client", "MCP Server", "工具服务"],
    messages: [
      {
        from: "MCP Client",
        to: "MCP Server",
        label: "tools/list",
        detail: "读取工具清单、版本和输入 Schema。",
      },
      {
        from: "MCP Server",
        to: "MCP Client",
        label: "工具声明",
        detail: "返回工具名称、参数和错误结构。",
      },
      {
        from: "MCP Client",
        to: "MCP Server",
        label: "tools/call",
        detail: "按契约发起固定请求。",
      },
      {
        from: "MCP Server",
        to: "工具服务",
        label: "执行工具",
        detail: "校验参数和权限后调用真实实现。",
      },
      {
        from: "工具服务",
        to: "MCP Client",
        label: "结果 / 错误",
        detail: "对照响应契约和业务行为。",
      },
    ],
    note: "工具升级后先检查发现层是否兼容，再试固定请求与错误响应。",
  },
  "6.6": {
    kind: "state",
    title: "短期记忆槽位",
    rows: [
      {
        from: "初始对话",
        event: "提供地址 A",
        to: "地址 A",
        detail: "短期记忆保存当前会话已确认的收货地址。",
      },
      {
        from: "地址 A",
        event: "修正为地址 B",
        to: "地址 B",
        detail: "地址槽位被覆盖，后续提交不能继续使用旧地址。",
      },
      {
        from: "地址 B",
        event: "只修改手机号 C",
        to: "地址 B + 电话 C",
        detail: "只更新指定字段，其他已确认字段必须保留。",
      },
    ],
    note: "新增、覆盖、撤销和指代四种变化，都要检查旧值失效且其他槽位不丢失。",
  },
  "6.7": {
    kind: "state",
    title: "长期记忆生命周期",
    rows: [
      {
        from: "长期记忆为空",
        event: "写入偏好：靠窗",
        to: "已保存偏好",
        detail: "持久化记忆写入完成，新会话可以检索到这条偏好。",
      },
      {
        from: "已保存偏好",
        event: "用户删除偏好",
        to: "偏好已删除",
        detail: "存储、缓存与检索索引都应停止返回这条偏好。",
      },
      {
        from: "新建会话",
        event: "查询长期记忆",
        to: "无该偏好",
        detail: "已删除内容不能重新被召回，只清空当前聊天记录不够。",
        tone: "warning",
      },
    ],
    note: "短期记忆随会话变化，长期记忆还要验证持久化、删除时效和跨会话检索。",
  },
  "6.8": {
    kind: "sequence",
    title: "多 Agent 任务交接",
    actors: ["总任务", "规划 Agent", "执行 Agent", "核验 Agent"],
    messages: [
      {
        from: "总任务",
        to: "规划 Agent",
        label: "目标 + 预算 + 约束",
        detail: "交付完整任务，不只给一句自然语言目标。",
      },
      {
        from: "规划 Agent",
        to: "执行 Agent",
        label: "子任务 + 输入 + 边界",
        detail: "交接时再次校验预算和工具权限。",
      },
      {
        from: "执行 Agent",
        to: "核验 Agent",
        label: "动作 + 结果 + 证据",
        detail: "保留返回值、失败信号和状态变化。",
      },
      {
        from: "核验 Agent",
        to: "总任务",
        label: "通过 / 退回",
        detail: "逐段回放，识别信息在哪次交接丢失。",
      },
    ],
    note: "每次交接都保存目标、约束、输入和返回值，并检查循环委派与责任边界。",
  },
  "6.11": {
    kind: "loop",
    title: "Agent 循环与退出",
    steps: [
      {
        label: "观察",
        detail: "读取当前状态和工具返回结果。",
      },
      {
        label: "决策",
        detail: "选择下一步行动或结束。",
      },
      {
        label: "行动",
        detail: "调用工具，产生可能的副作用。",
      },
      {
        label: "检查",
        detail: "核对目标、预算、重复行动和终止条件。",
      },
    ],
    exits: [
      "达到目标",
      "权限拒绝或不可恢复错误",
      "步数 / 时间 / Token 耗尽",
      "检测到重复行动",
      "人工取消",
    ],
    note: "每个出口都要说明保留哪些状态、要不要补偿，以及是否允许恢复。",
  },
  "6.14": {
    kind: "trace",
    title: "一次请求的 Trace 瀑布",
    spans: [
      {
        label: "用户请求",
        detail: "从收到请求到返回最终答案。",
        start: 0,
        end: 100,
        depth: 0,
      },
      {
        label: "检索",
        detail: "查找候选文档。",
        start: 8,
        end: 40,
        depth: 1,
      },
      {
        label: "重排",
        detail: "调整候选排序。",
        start: 42,
        end: 57,
        depth: 1,
      },
      {
        label: "模型生成",
        detail: "读取上下文并生成回答。",
        start: 60,
        end: 94,
        depth: 1,
        tone: "warning",
      },
      {
        label: "引用校验",
        detail: "检查回答是否被证据支持。",
        start: 76,
        end: 92,
        depth: 2,
        tone: "success",
      },
    ],
    note: "把 Span 重建成调用树，再累计时间，才能看出慢在检索、生成还是校验。",
  },
  "7.10": {
    kind: "compare",
    title: "LLM 评审的位置偏差",
    left: {
      label: "第一次：A 在前",
      items: [
        "评审模型比较回答 A 与回答 B",
        "记录分数、理由与偏好",
        "位置可能影响最终选择",
      ],
    },
    right: {
      label: "第二次：B 在前",
      items: [
        "交换两个回答的展示顺序",
        "题目、标准与模型保持不变",
        "比较两次分数是否翻转",
      ],
    },
    verdict: "单次评审分不出内容质量和位置偏差。",
    note: "用隐藏参考标准检查评分理由，低分样本再人工复核。",
  },
  "7.2": {
    kind: "layers",
    title: "分层抽样与样本配额",
    layers: [
      {
        label: "高风险 / 新需求 · 50%",
        detail: "全量或高比例抽样，优先覆盖新功能、资金权限与高失败损失场景。",
        tone: "warning",
      },
      {
        label: "中风险 · 30%",
        detail: "覆盖主要业务流程、常见边界和不同输入长度。",
      },
      {
        label: "低风险 / 长尾 · 20%",
        detail: "保留代表性样本，按层汇总后再用固定权重合并。",
        tone: "success",
      },
    ],
    note: "先固定各层权重再比较版本，避免样本构成变化掩盖真实退步。",
  },
  "7.12": {
    kind: "tree",
    title: "Bad Case 最早的失败点",
    root: {
      label: "回答引用了旧政策",
      detail: "从资料到回答分三层找最早失败点。",
    },
    branches: [
      {
        label: "上游 · 资料版本",
        detail: "旧文档仍被解析、索引或缓存。",
      },
      {
        label: "中间 · 检索与拼接",
        detail: "P2 没被召回，或在重排、预算处丢失。",
      },
      {
        label: "生成 · 忽略新证据",
        detail: "提示里已有 14 天，但回答仍写 7 天。",
        tone: "warning",
      },
    ],
    note: "逐层替换正确证据做对照，记录主因和次因，修复后加入长期回归集。",
  },
  "8.5": {
    kind: "curve",
    title: "闭环压测的到达率变化",
    stages: ["10 并发", "30 并发", "60 并发", "90 并发", "维持", "恢复"],
    series: [
      {
        label: "并发用户",
        points: [10, 30, 60, 90, 90, 90],
      },
      {
        label: "实际完成请求",
        points: [10, 26, 42, 48, 42, 36],
        tone: "warning",
      },
    ],
    note: "响应变慢时，闭环压测发出的请求会减少；并发数不等于每秒到达请求数。",
  },
  "8.7": {
    kind: "curve",
    title: "预热、稳态与恢复",
    stages: ["预热", "加压", "稳态 1", "稳态 2", "撤压", "恢复"],
    series: [
      {
        label: "延迟",
        points: [20, 42, 52, 58, 35, 18],
        tone: "warning",
      },
      {
        label: "内存",
        points: [28, 34, 42, 62, 78, 38],
        tone: "danger",
      },
    ],
    note: "恒定负载下对齐内存、队列和延迟曲线，撤压后观察资源是否真正回落。",
  },
  "10.2": {
    kind: "matrix",
    title: "需求条件覆盖矩阵",
    rows: ["正常下单", "库存不足", "重复提交", "权限拒绝"],
    columns: ["规则条件", "接口断言", "异常路径", "业务副作用"],
    marks: [
      [1, 1, 1, 1],
      [1, 1, 1, 0],
      [0, 1, 1, 1],
      [0, 1, 0, 1],
    ],
    legend: ["● 已覆盖", "○ 空白"],
    note: "把需求拆成可验证条件并标出覆盖，空白格比用例总数更能说明问题。",
  },
  "10.5": {
    kind: "compare",
    title: "AI 自动修复 UI 脚本",
    left: {
      label: "自动修复给出候选",
      items: [
        "页面改版后把定位器换到相邻按钮",
        "脚本可能点得通，却操作了错对象",
        "只检查元素存在无法发现业务错误",
      ],
    },
    right: {
      label: "独立验收修复",
      items: [
        "核对角色、可访问名称和页面上下文",
        "断言操作后的业务状态",
        "关键动作保留人工复核",
      ],
    },
    verdict: "自动修复可以省编辑时间，不能替代对目标正确性的独立验证。",
    note: "保留定位器变更差异，并用故意失效的页面验证断言能否报警。",
  },
  "11.1": {
    kind: "pipeline",
    title: "评测平台任务链",
    steps: [
      {
        label: "浏览器提交",
        detail: "服务端返回持久任务 ID，关闭页面也不丢任务。",
      },
      {
        label: "进入队列",
        detail: "状态写为排队，保存重试、优先级和提交人。",
      },
      {
        label: "执行器领取",
        detail: "原子领取与租约防止两个执行器重复计分。",
      },
      {
        label: "心跳与恢复",
        detail: "持续记录进度，执行器失联后允许重新领取。",
      },
      {
        label: "结果落库",
        detail: "完成、失败或取消都能按任务 ID 恢复查询。",
      },
    ],
    note: "浏览器只负责提交和展示，唯一执行状态应在持久任务系统中。",
  },
  "11.4": {
    kind: "hub",
    title: "用 Run ID 关联一次运行",
    center: {
      label: "Run ID",
      detail: "一次评测运行的唯一关联键。",
      tone: "success",
    },
    nodes: [
      {
        label: "模型版本",
        detail: "权重、型号与生成参数。",
      },
      {
        label: "提示与索引",
        detail: "提示模板、文档和索引版本。",
      },
      {
        label: "质量与评分",
        detail: "样本结果、评分器版本和失败项。",
      },
      {
        label: "Trace 与成本",
        detail: "调用链、延迟、Token 和费用。",
      },
    ],
    note: "线上分数下降时，沿 Run ID 找到对应版本和脱敏样本，才能回放复现。",
  },
  "11.11": {
    kind: "compare",
    title: "多模态反事实对照",
    left: {
      label: "原图 · 车辆在左侧",
      items: ["提问：车辆在哪边？", "回答：左侧", "记录图像与问题"],
    },
    right: {
      label: "反事实图 · 车辆移到右侧",
      items: ["保持问题不变", "只替换决定答案的视觉证据", "回答应改为右侧"],
    },
    verdict: "答案必须随视觉证据改变，凭常识猜中一次不算看懂图片。",
    note: "再加入模糊、遮挡和文本与图像冲突的困难样本。",
  },
  "11.12": {
    kind: "pipeline",
    title: "具身任务分阶段验收",
    steps: [
      {
        label: "冻结场景",
        detail: "固定起始位置、目标物体和环境状态。",
      },
      {
        label: "感知",
        detail: "确认机器人能否识别目标及其位置。",
      },
      {
        label: "规划",
        detail: "检查选择的路径和动作顺序是否合理。",
      },
      {
        label: "执行",
        detail: "核对终态距离、碰撞、超时和是否完成放置。",
      },
    ],
    note: "只统计“是否看见目标”不够，要按阶段给数据、规划和执行团队反馈。",
  },
};

export function diagramFor(id: string): DiagramSpec | undefined {
  return diagrams[id];
}
