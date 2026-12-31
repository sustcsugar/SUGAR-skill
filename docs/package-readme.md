# SUGAR　{{VERSION}}

本包只包含 `skills/` 中的英文技能，可接收中文请求和已有中英文记录。安装命令不需要选择语言。中文技能说明和模板在源码仓库 `skills-zh/README.md` 中对照查阅。

本版包含 26 个技能。用 `python tools/install.py --bundle hardware-design` 预览硬件绘图及访谈技能，用 `--bundle design-interview` 预览访谈组合。确认后添加 `--apply` 安装。

从一次讨论开始，保留能写入 spec 的决定和证据。在已安装 SUGAR 的会话中输入：

```text
$sugar-decide 和我讨论这个需求。我会给一个真实例子，先问会改变方案的问题。
```

打开 [离线手册](SUGAR.html) 查看从讨论到交付的示例和留档约定。若想直接引用正文，可读 [Markdown 手册](SUGAR.md)。每个技能都有自己的入口，可以直接选择所需的交付物。

| 想交付什么 | 调用 |
|---|---|
| 根据当前意图获取下一步与技能建议 | `$sugar-go` |
| 登记或查询需求，确定项目记录与交付物位置 | `$sugar-assets` |
| 盘点记录位置、确认沿用或迁移，并保存项目设置 | `$sugar-check` |
| 澄清一个取舍，留下决定及依据 | `$sugar-decide` |
| 核查观点、追溯来源、调研领域或比较方案证据 | `$sugar-research` |
| 得到一条更准确、可直接发送的提示词 | `$sugar-sharpen` |
| 让助手用自己的话复述你的目标和要解决的问题，核对理解是否一致 | `$sugar-in-your-own-words` |
| 学习专业词汇，用核实的概念重述问题 | `$sugar-reframe` |
| 把已确认的讨论整理成规格 | `$sugar-spec` |
| 实施一张票或一项明确改动 | `$sugar-implement` |
| 将已确认规格拆成可验收、有依赖的工作票 | $sugar-to-tickets |
| 将一组有依赖的工作票集成为完整规格交付 | `$sugar-implement-spec` |
| 围绕一个公开行为做测试先行开发 | `$sugar-tdd` |
| 对照规格与项目标准审查变更 | `$sugar-review` |
| 全量审计项目质量、规范执行与覆盖缺口 | `$sugar-audit` |
| 找出值得改进的模块结构与测试接口 | `$sugar-codebase` |
| 绘制 SoC、GPU 或 IP 的硬件模块与端口互联图 | `$sugar-architecture-ic`（Node.js 18+） |
| 整理 Verilog RTL 和 testbench 的端口、例化与缩进 | `$sugar-verilog-style` |
| 设计、验证或审查数字 IC RTL/SystemVerilog/UVM | `$sugar-digital-ic` |
| 只在对话中把计划问透 | `$sugar-grill-me` |
| 按决策依赖分轮提问 | `$sugar-grilling` |
| 维护领域术语和决策记录 | `$sugar-domain-modeling` |
| 访谈过程中同步记录领域决定 | `$sugar-grill-with-docs` |
| 把重复流程做成技能，或修订并验证已有技能 | `$sugar-create-skill` |
| 查 DSH 的 Token、缓存、Orca 任务和 MCP 占比 | `$sugar-where-is-my-token` |
| 从真实损失复盘，提出可检验的流程改进 | `$sugar-refine` |

项目可选择用 Spec 登记需求。先确认 .sugar/project.md 已启用且当前有写入授权；简单 Bug 和小改沿用项目 Task。见 [登记、索引与验收](skills/sugar-assets/references/spec-lifecycle.md)。

[工作流 spec](docs/specs/workflow.md) 记录这套流程自身的要求。全项目共用一份[项目术语表](GLOSSARY.md)。用[决策索引](docs/adr/ADR-index.md)、[问题索引](docs/issues/ISSUE-index.md)和[待办索引](docs/todos/TODO-index.md)进入每条记录的详情。

## 使用范围

技能说明和绘图控件以英文为主，可使用中文项目数据。按原位置维护现有规格和待办。Token 报表仅在显式请求后读取选定的本机日志，默认用临时代号表示会话、任务、模型和工具。运行要求见[报表说明](skills/sugar-where-is-my-token/SKILL.md)。

## 安装

在解压后的套件目录运行。第一条命令预览安装位置，第二条复制套件的技能目录，包含项目约定检查技能。Windows 可用 `py -3` 代替 `python3`。

```sh
python3 tools/install.py
python3 tools/install.py --apply
```

可用 `--dest` 指定技能父目录。对于已有的不同内容，安装器会提示路径，请核对后处理。已安装旧版的用户可用新的目标目录试用本版，旧版 `sugar` 由安装者自行管理。版本号见 [VERSION](VERSION)。

转交套件前请查看 [项目环境](skills/sugar-implement/references/environment.md) 和示范记录，按项目设置确认目标系统、权限及目录。

## 硬件架构绘图

[`$sugar-architecture-ic`](skills/sugar-architecture-ic/README.md) 提供 76 个硬件组件。**统一硬件语义模型，统一绘图编译过程，统一视觉表达能力，按需配置交付形式。**

绘图类型、布局、实例表达、视觉设计、质量约束与交付配置相互独立。[统一查看器](skills/sugar-architecture-ic/references/appearance.md)支持独立选择主题、颜色方式与编辑权限，并提供印刷预览和灰度自动检查。[四路计算单元示例](skills/sugar-architecture-ic/examples/cells/unified.json)默认只生成一份可编辑 HTML。[层级浏览](skills/sugar-architecture-ic/references/hierarchy.md)支持逐层展开子系统。点击 Export 选择 SVG、PDF、PNG×2、Save IR、Export Read-Only Page 或 Save HTML As，CLI 支持显式批量导出。[组件库](skills/sugar-architecture-ic/references/components.md)中的 `symbol=stack` 表示 LIFO 存储器。

## 数字 IC 设计与验证

绘图使用 `$sugar-architecture-ic`。设计验证与排版技能可单独选择，原有 `hardware-design` 组合包的范围保持不变。

[`$sugar-digital-ic`](skills/sugar-digital-ic/SKILL.md) 面向 Verilog、SystemVerilog、SVA 与 UVM 的设计、验证和代码审查，含 [RTL/SystemVerilog 审查基线](skills/sugar-digital-ic/references/rtl-sv-review.md)、[UVM 验证审查基线](skills/sugar-digital-ic/references/uvm-verification.md) 和[工具证据指南](skills/sugar-digital-ic/references/tool-evidence.md)，不绑定特定 EDA 工具。

## 带文档的设计访谈

只想在对话中把想法问透，用 `$sugar-grill-me`。运行 `python3 tools/install.py --skill sugar-grill-me` 可预览它和必需依赖 `sugar-grilling`。

使用 `$sugar-grill-with-docs` 按依赖顺序确认设计选择，澄清术语并按需记录 ADR。分轮访谈和领域建模规则已随套件提供。

`$sugar-grilling` 可单独用于分轮提问，`$sugar-domain-modeling` 可单独维护术语表和 ADR。使用 `$sugar-grill-with-docs` 时请同时安装这两项依赖。

## 个人技能安装与更新

统一使用 ~/.agents/skills。先运行 python tools/install.py 预览，再加 --apply。已有内容不同，用 --update 预览备份替换计划，核对后加 --apply。旧版保存在目标技能父目录旁的 sugar-backups，不进入技能发现目录。CODEX_HOME 不影响默认位置。显式传入旧 ~/.codex/skills 或 CODEX_HOME/skills 时也转到统一目录。

检测到旧目录中的同名副本或联接时，报告路径并停止，先移出技能目录备份。安装不创建目录联接。更新逐技能暂存并校验，旧版备份后整目录替换，失败恢复。不合并已删除文件，拒绝符号链接和目录联接。
