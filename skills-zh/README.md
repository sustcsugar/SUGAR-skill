# SUGAR 技能中文对照

本目录供阅读和校对。运行、安装和分发只使用 [skills/ 下的英文技能](../skills/)。技能可接收中文请求，并保留已有的项目用语、记录和输入数据。中文对照与英文源使用同一份[注册清单](../skills.json)，不需要另外安装。

先从[使用导航](sugar-go/SKILL.md)按目标选技能。下表左列进入中文说明，右列打开英文运行源。每个目录中的 `agents/openai.yaml` 对照宿主展示文案和调用策略。

阅读命令时，把“技能目录”理解为已安装的英文目录或仓库中的 `skills/<技能名>/`。脚本、编译器、测试、Schema、主题、RTL 和示例输入共用这一份实现。中文说明中的对应链接直接指向共享文件。中文排期模板保留中文任务名和资源名，可用同一个排期脚本验证。

## 选择、澄清与调研

| 中文说明 | 适用任务 | 英文运行源 |
|---|---|---|
| [sugar-go](sugar-go/SKILL.md) | SUGAR 使用指导。根据用户想得到的结果和已有进展，推荐下一步技能，说明必要的先后关系，并给出可直接使用的请求 | [English](../skills/sugar-go/SKILL.md) |
| [sugar-in-your-own-words](sugar-in-your-own-words/SKILL.md) | 用自己的话复述用户的目标和要解决的问题 | [English](../skills/sugar-in-your-own-words/SKILL.md) |
| [sugar-sharpen](sugar-sharpen/SKILL.md) | 改写用户已有的任务提示词，补足原始材料、验证方法与完成条件 | [English](../skills/sugar-sharpen/SKILL.md) |
| [sugar-reframe](sugar-reframe/SKILL.md) | 从具体问题学习专业词汇，核实出处，用准确的词重述需求 | [English](../skills/sugar-reframe/SKILL.md) |
| [sugar-grill-me](sugar-grill-me/SKILL.md) | 通过多轮追问澄清方案与设计取舍 | [English](../skills/sugar-grill-me/SKILL.md) |
| [sugar-grilling](sugar-grilling/SKILL.md) | 分轮提出有依据的问题，逐项检验想法和前提 | [English](../skills/sugar-grilling/SKILL.md) |
| [sugar-grill-with-docs](sugar-grill-with-docs/SKILL.md) | 分轮追问设计，在达成共识时更新术语表和决策记录 | [English](../skills/sugar-grill-with-docs/SKILL.md) |
| [sugar-domain-modeling](sugar-domain-modeling/SKILL.md) | 厘清概念和边界，在项目术语表与决策记录中维护领域模型 | [English](../skills/sugar-domain-modeling/SKILL.md) |
| [sugar-decide](sugar-decide/SKILL.md) | 围绕一项取舍分轮追问，查事实、比较选项，把已确认的决定和依据写入 ADR | [English](../skills/sugar-decide/SKILL.md) |
| [sugar-research](sugar-research/SKILL.md) | 按问题选择证据和方法，核查观点、调研领域并说明结论边界 | [English](../skills/sugar-research/SKILL.md) |

## 规格、实现与评审

| 中文说明 | 适用任务 | 英文运行源 |
|---|---|---|
| [sugar-spec](sugar-spec/SKILL.md) | 将已讨论的需求、决定和验收例子整理为可交接的规格 | [English](../skills/sugar-spec/SKILL.md) |
| [sugar-to-tickets](sugar-to-tickets/SKILL.md) | 将已确认的规格拆成有依赖关系、可独立验收的工作票，并标明就绪与阻塞状态 | [English](../skills/sugar-to-tickets/SKILL.md) |
| [sugar-implement](sugar-implement/SKILL.md) | 按一张已明确的工单或一个可验收改动实施，交付变更和验证结果 | [English](../skills/sugar-implement/SKILL.md) |
| [sugar-implement-spec](sugar-implement-spec/SKILL.md) | 按依赖次序实施整份 spec，把各张工作票集成并逐项验收 | [English](../skills/sugar-implement-spec/SKILL.md) |
| [sugar-tdd](sugar-tdd/SKILL.md) | 通过公开接口逐个实施行为，每次先观察测试因预期原因失败，再做最小实现 | [English](../skills/sugar-tdd/SKILL.md) |
| [sugar-review](sugar-review/SKILL.md) | 按固定基线审查变更，分别报告规格符合性和项目标准问题 | [English](../skills/sugar-review/SKILL.md) |
| [sugar-audit](sugar-audit/SKILL.md) | 逐模块审计项目质量，报告风险、覆盖缺口和复验依据 | [English](../skills/sugar-audit/SKILL.md) |
| [sugar-codebase](sugar-codebase/SKILL.md) | 检查模块接口和可测试性，提出有证据的项目结构改进候选 | [English](../skills/sugar-codebase/SKILL.md) |
| [sugar-refine](sugar-refine/SKILL.md) | 从一次工作复盘找出值得改进的地方，用具体案例验证流程改动 | [English](../skills/sugar-refine/SKILL.md) |

## 数字硬件

| 中文说明 | 适用任务 | 英文运行源 |
|---|---|---|
| [sugar-architecture-ic](sugar-architecture-ic/SKILL.md) | 编译 SoC、GPU 与 IP 模块架构图，离线编辑和导出 | [English](../skills/sugar-architecture-ic/SKILL.md) |
| [sugar-digital-ic](sugar-digital-ic/SKILL.md) | 依据可追溯证据，完成数字 IC 的 RTL 设计、SystemVerilog 和 UVM 验证、评审与收敛 | [English](../skills/sugar-digital-ic/SKILL.md) |
| [sugar-verilog-style](sugar-verilog-style/SKILL.md) | 统一手写 RTL 与自检测试台的排版，复核接口映射并验证仿真结果 | [English](../skills/sugar-verilog-style/SKILL.md) |

## 资产、维护与用量

| 中文说明 | 适用任务 | 英文运行源 |
|---|---|---|
| [sugar-assets](sugar-assets/SKILL.md) | 确定项目记录、临时数据和交付物的存放与清理规则 | [English](../skills/sugar-assets/SKILL.md) |
| [sugar-check](sugar-check/SKILL.md) | 盘点项目记录与运行资产，核对目录约定并预览清理或迁移操作 | [English](../skills/sugar-check/SKILL.md) |
| [sugar-create-skill](sugar-create-skill/SKILL.md) | 从对话或工作流程创建技能，修改已有技能或迁移安装位置 | [English](../skills/sugar-create-skill/SKILL.md) |
| [sugar-where-is-my-token](sugar-where-is-my-token/SKILL.md) | 用简表和占比条查 DSH 与 Orca 任务的 Token、缓存和 MCP 开销 | [English](../skills/sugar-where-is-my-token/SKILL.md) |

## 中文样例标题与共享输入

以下样例直接指向英文运行源。要复现原中文示例，在工作副本中只改顶层 `title`，保留所有标识、引脚、拓扑与布局。

| 原中文标题 | 共享 IR |
|---|---|
| 硬件架构图 | [examples/cells/blank.json](../skills/sugar-architecture-ic/examples/cells/blank.json) |
| 时钟通路  /  门控与分频 | [examples/cells/clock.json](../skills/sugar-architecture-ic/examples/cells/clock.json) |
| 数据通路  /  选择、乘加与寄存 | [examples/cells/datapath.json](../skills/sugar-architecture-ic/examples/cells/datapath.json) |
| DMA  /  数据通路 | [examples/dma/architecture.json](../skills/sugar-architecture-ic/examples/dma/architecture.json) |
| GPU  /  计算与存储体系 | [examples/gpu/architecture.json](../skills/sugar-architecture-ic/examples/gpu/architecture.json) |
| AMBA  /  多级总线与协议桥 | [examples/soc/amba.json](../skills/sugar-architecture-ic/examples/soc/amba.json) |
| SoC  /  系统互联 | [examples/soc/architecture.json](../skills/sugar-architecture-ic/examples/soc/architecture.json) |

## 对照与贡献

中文稿沿用英文源的相对路径、技能名、规则编号、参数和依赖。上传前按[工程指南](../docs/engineering.md)复核双语对照。第三方技能的来源和许可见[上游清单](../vendor/manifest.json)，对应技能的英文目录中保留完整许可原文。
