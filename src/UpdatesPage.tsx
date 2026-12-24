import { ArrowRight, ArrowUpRight, Github } from "lucide-react";

// Group learner-facing changes by release date, newest first. Keep technical details in CHANGELOG.md.
const updates = [
  {
    date: "2026-12-24",
    title: "从诊断到复习，下一步更清楚了",
    changes: [
      "诊断后可以自己选择跳过哪些章节，原来设置的学习日期和每周时长会保留。",
      "课末小结会列出错题和未答题。回到首页，就能看到下次复习时间和本章实验。",
      "模拟面试后，点开标记为“需要复习”的题目就能回看对应课程。",
      "更新日志里的链接可以直达相关课程和工具。",
      "GitHub 新增课程纠错、功能故障和功能建议表单，可按问题类型提交反馈。",
    ],
    links: [
      ["查看学习路线", "path"],
      ["模拟面试", "jobs/mock"],
    ],
  },
  {
    date: "2026-12-21",
    title: "按测试任务找工具，按知识点看图解",
    changes: [
      "工具导航收录了 21 款工具。选定测试任务，就能查看适用场景、上手步骤和官方文档。",
      "81 节课用上了 17 种图解。学状态迁移时，可以顺着订单状态看出哪些操作会被拒绝。",
    ],
    links: [
      ["浏览工具导航", "tools"],
      ["查看状态迁移图", "lesson/1.3"],
    ],
  },
  {
    date: "2026-12-18",
    title: "三种课程，三种练习方式",
    changes: [
      "技术实验课可以运行 Python，系统推演课先预测结果，场景决策课需要写下判断依据。",
      "每节课都增加了面试参考。先试着回答，再对照回答要点和后续追问。",
      "学习路线会根据每周投入重新排期，答过的自测题会按间隔安排复习。",
    ],
    links: [
      ["进入课程中心", "courses"],
      ["今日复习", "me/due"],
    ],
  },
  {
    date: "2026-12-16",
    title: "补齐 133 节详课，更新招聘样本",
    changes: [
      "11 章课程都补充了场景和练习。搜索关键词时，也可以找到讲解中的内容。",
      "新增 21 条 AI 测试岗位样本，可以对照招聘要求选择学习方向。",
    ],
    links: [["查看招聘样本", "jobs/sample"]],
  },
  {
    date: "2026-12-15",
    title: "AI Tester 首版发布",
    changes: [
      "从技能树选择学习方向，在 24 项实验和 3 个综合项目中练习。学习进度保存在当前浏览器中。",
    ],
    links: [
      ["查看技能树", "tree"],
      ["综合项目", "labs/projects"],
    ],
  },
];

export function UpdatesPage() {
  return (
    <div className="updates">
      <div className="heading row">
        <h1>更新日志</h1>
        <a
          href="https://github.com/CrDym/ai-tester-roadmap/blob/main/CHANGELOG.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={16} /> 完整记录 <ArrowUpRight size={15} />
        </a>
      </div>
      <ol className="timeline">
        {updates.map(({ date, title, changes, links }, index) => (
          <li key={date}>
            <div className="update-date">
              <time dateTime={date}>{date}</time>
              {index === 0 && <span className="tag">最新</span>}
            </div>
            <section className="card">
              <h2>{title}</h2>
              <ul>
                {changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
              <div className="actions">
                {links.map(([label, route]) => (
                  <a key={route} href={"#" + route}>
                    {label} <ArrowRight size={15} />
                  </a>
                ))}
              </div>
            </section>
          </li>
        ))}
      </ol>
    </div>
  );
}
