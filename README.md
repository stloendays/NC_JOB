# NC_JOB

国企 / 央企求职与招聘备考资料库。

## 央国企技术岗与暑期项目

- [高端央国企技术岗与暑期项目雷达](recruiting/soe-technical-targets.md)：按暑期项目、正式校招和业务观察区分 14 个目标单元；列出岗位、专业学历、英语、届别和实习档期等已知条件，并给出工程项目准备清单。

## 中国石油（CNPC）招聘备考

### 历年笔试回忆题
- [2021—2025 年历年笔试回忆题精选与解析](question-bank/cnpc-past-paper-examples-2021-2025.md)

### 政治理论与时政热点
- [政治理论与时政热点专项题库：第 046—100 题](question-bank/cnpc-political-theory-current-affairs-046-100.md)

### 政治历史与重大纪念活动
- [政治历史、纪念活动与纪律法规专项题库：第 101—150 题](question-bank/cnpc-political-history-commemorations-discipline-101-150.md)

### 化工工艺岗位专项
- [工艺工程岗位专项题库：第 016—045 题](question-bank/cnpc-process-engineering-practice-016-045.md)

### 企业文化与能源政策
- [截图转录专项题：第 9—12 题](question-bank/cnpc-enterprise-culture-009-012.md)
- [能源法、中国石油企业文化、跨部门协作与载人航天](study-notes/cnpc-energy-culture-reference.md)
- [企业文化与能源政策巩固练习：第 001—015 题](question-bank/cnpc-related-practice-001-015.md)

## 命令行刷题（Interactive quiz）

使用 Node.js 22 或更新的 LTS 版本；无需安装第三方依赖。自编题库共 150 题，其中 147 道选择题可自动判分，3 道简答题仍在 Markdown 中复习。截图转录题及历年回忆题保持独立，不混入自编题编号。

```bash
node tools/quiz.js --count 20
node tools/quiz.js --topic process --count 10
node tools/quiz.js --topic politics --count 15
node tools/quiz.js --review
node tools/quiz.js --check
node --test tests/quiz.test.js
```

支持单选与多选（例如 `ACD`），逐题显示答案、解析和原始文件，退出请输入 `q`。错题保存在本地 `.nc-job-progress.json`，答对后自动移除。该文件已加入 `.gitignore`。检查命令校验编号、选项及答案的结构一致性；它不核验时政、法律或历史事实的正确性。

## 目录结构

NC_JOB/
├── README.md
├── recruiting/soe-technical-targets.md
├── tools/quiz.js
├── tests/quiz.test.js
├── question-bank/
│   ├── cnpc-enterprise-culture-009-012.md
│   ├── cnpc-related-practice-001-015.md
│   ├── cnpc-past-paper-examples-2021-2025.md
│   ├── cnpc-political-theory-current-affairs-046-100.md
│   ├── cnpc-political-history-commemorations-discipline-101-150.md
│   └── cnpc-process-engineering-practice-016-045.md
└── study-notes/
    └── cnpc-energy-culture-reference.md

## 资料维护原则

1. 原题、选项、答案和解析分开记录；截图无法辨认的文字标注待核验。
2. 考生回忆题、机构整理题、分公司上传卷和自编练习分开标注，不冒充官方真题。
3. 自编练习必须明确标注“自编”，不代表招聘单位公布的原题。
4. 法律、政策和时政信息优先引用政府部门及官方机构来源。
5. 企业文化概念优先引用中国石油官方企业文化手册和新闻中心。
6. 区分官方原文、备考归纳和岗位应用示例，避免把解释性内容误当作制度原文。
7. 时政题目注明资料截止日期，后续重大会议和政策按年份追加。
8. 后续新增题目时，保留年份、考点标签、易错点和来源链接，便于复习与追溯。
