# SUGAR 1.6.0

项目可选择用 Spec 登记需求。先确认 .sugar/project.md 已启用且当前有写入授权；简单 Bug 和小改沿用项目 Task。见 [登记、索引与验收](skills/sugar-assets/references/spec-lifecycle.md)。

**SUGAR 的五个语义为 Situate（定位）、Understand（理解）、Ground（落地）、Act（行动）、Refine（精进）。它们用于品牌展示与工作语义表达。技能按目标和已有材料灵活选择，可直接进入、往返或跳过，无需依次执行五步。清理旧流程约束时应保留这五个语义及对应的 SUGAR 展示。**

[sugar-assets](skills/sugar-assets/SKILL.md) 统一管理项目资产约定。安装器、单技能包和组合包都会带上必需依赖。已有目录优先，项目设置、忽略规则和自定义目录见[位置示例](skills/sugar-assets/references/project-settings.md)。只读盘点可从使用项目根运行 `python <sugar-check安装目录>/scripts/assets.py`。

本版恢复交互式纸雕首页，提供 26 个技能。用 [`$sugar-audit`](skills/sugar-audit/SKILL.md) 审计存量质量，用 [`$sugar-codebase`](skills/sugar-codebase/SKILL.md) 研究模块边界。新增硬件架构绘图、数字 IC 设计与验证、分轮访谈和领域建模工作流。可按技能或组合包安装，发布流程统一检查依赖、上游文件、浏览器渲染和 PDF。

在新项目或已有项目中使用 `$sugar-check` 可盘点 TODO、ISSUE、ADR。确认的位置和选择保存在工作项目的 `.sugar/project.md`，供其他技能读写记录时使用。

拿不准下一步时，把目标和已有材料告诉 `$sugar-go`。它会推荐适合的技能，并说明先做什么、为什么。

要核查观点、追溯资料或评估方案，用 [`$sugar-research`](skills/sugar-research/SKILL.md)。例如“核查这份报告的增长数据，区分独立来源和转载，只给一页结论”。

想确认助手是否理解了你的目标和要解决的问题，用 [`$sugar-in-your-own-words`](skills/sugar-in-your-own-words/SKILL.md) 让它用自己的话复述。

从一个真实例子开始，用 `$sugar-decide` 追问关键取舍，按需用 `$sugar-sharpen` 改写请求、用 `$sugar-reframe` 学习专业词汇。讨论成熟后形成 spec，用 $sugar-to-tickets 拆票，接着用 TDD 实现、审查改动、复盘过程。

```text
$sugar-decide 和我讨论这个需求。我会给一个真实例子，先问会改变方案的问题。
```

[使用手册](SUGAR-site/index.html) · [技能目录与用法](docs/guide/04.md) · [版本](VERSION)

尚未安装时，直接在仓库里请代理读取 `skills/sugar-decide/SKILL.md`，再告诉它你的想法。需要在其他项目中调用时，参见[安装说明](docs/package-readme.md#安装)。

用 [`$sugar-where-is-my-token`](skills/sugar-where-is-my-token/SKILL.md) 按模型或 Orca 任务统计 DSH 的 Token、缓存和 MCP 占用。只读取明确选择的范围，默认用临时代号表示会话、任务、模型和工具。脚本和压缩依赖见[使用说明](skills/sugar-where-is-my-token/SKILL.md)。

要把重复流程做成技能，可直接调用 `$sugar-create-skill`，也可带上 `$sugar-refine` 的复盘结果。例如：

```text
$sugar-create-skill 把刚才核对发版清单和版本标签的步骤做成项目技能，先查有没有同类技能，再用一致和不一致的样例验证。
```

[范围管理说明](skills/sugar-create-skill/references/scopes.md)包含创建与迁移命令。各平台统一使用 `~/.sugar/config.json`。旧版用户运行 `python skills/sugar-create-skill/scripts/scope.py migrate-config` 预览，追加 `--apply` 迁移。首次使用可在仓库根运行 `python skills/sugar-create-skill/scripts/scope.py config --apply`，默认每次未指定范围时询问。

## 语言与已有项目

[中文对照索引](skills-zh/README.md)列出全部技能的中英文入口、适用任务和共享文件。`skills-zh/` 供阅读和校对。安装器、单技能包与组合包均只使用 `skills/` 英文源，没有语言切换参数。贡献者请按[双语维护流程](docs/engineering.md#双语维护流程)同步修改。

技能入口、模板和绘图控件以英文为主，可继续用中文提问、命名模块和填写待办。已有项目沿用原记录位置与编号。绘图时，Edit 打开布局编辑，Preview 检查印刷版面，Check 查看质量报告。组件库和编辑器仍可用中文名称搜索。

## 项目记录

[项目术语表](GLOSSARY.md) 统一记录项目约定、专业词义、来源和适用范围。本项目的词表、规格和三类记录作为公开示例随发布包分发。讨论产生的取舍、待解决的问题和具体行动分别记入[决策索引](docs/adr/ADR-index.md)、[问题索引](docs/issues/ISSUE-index.md)和[待办索引](docs/todos/TODO-index.md)。沿索引可以读到每条详情以及它影响的 [spec](docs/specs/workflow.md)。

## 硬件架构绘图

[`$sugar-architecture-ic`](skills/sugar-architecture-ic/README.md) 提供 76 个硬件组件。**统一硬件语义模型，统一绘图编译过程，统一视觉表达能力，按需配置交付形式。**

绘图类型、布局、实例表达、视觉设计、质量约束与交付配置相互独立。[统一查看器](skills/sugar-architecture-ic/references/appearance.md)支持独立选择主题、颜色方式与编辑权限，并提供印刷预览和灰度自动检查。[四路计算单元示例](skills/sugar-architecture-ic/examples/cells/unified.json)默认只生成一份可编辑 HTML。[层级浏览](skills/sugar-architecture-ic/references/hierarchy.md)支持逐层展开子系统。点击 Export 选择 SVG、PDF、PNG×2、Save IR、Export Read-Only Page 或 Save HTML As，CLI 支持显式批量导出。[组件库](skills/sugar-architecture-ic/references/components.md)中的 `symbol=stack` 表示 LIFO 存储器。

## 开发与验证

技能源码在 [skills/](skills/)，可复用的留档说明在 [records.md](skills/sugar-decide/references/records.md)。手册由[上手示例](docs/guide/01.md)与留档说明生成。页面模板在 [tools/art/page.html](tools/art/page.html)，版本号取自根目录 VERSION。

在项目根目录运行下列命令。Windows 可将 `python3` 换为 `py -3`。

```sh
python3 -m pip install -r tools/requirements.txt
npm install --no-save --no-package-lock playwright@1.56.1
npx playwright install chromium
python3 tools/doctor.py
python3 tools/check.py --benchmark
python3 tools/check.py --release
```

构建会同步更新网站首页与离线手册。打包会校验每个文件，运行解压后套件的测试和安装预览，在 `dist/` 生成版本化整包、网站部署包、独立包、组合包和校验清单。网站改版须遵循[视觉与交互规范](docs/site-design.md)。

## 数字 IC 设计与验证

绘图使用 `$sugar-architecture-ic`。设计验证与排版技能可单独选择，原有 `hardware-design` 组合包的范围保持不变。

[`$sugar-verilog-style`](skills/sugar-verilog-style/SKILL.md) 提供 Verilog RTL 与自检 testbench 排版规范、示例及只读检查器。

[`$sugar-digital-ic`](skills/sugar-digital-ic/SKILL.md) 面向 Verilog、SystemVerilog、SVA 和 UVM 的数字 IC 设计与验证：从需求得到微架构与验证计划，起草或评审 RTL 与测试平台代码，排查失败和覆盖率缺口。内置 [RTL/SystemVerilog 审查基线](skills/sugar-digital-ic/references/rtl-sv-review.md)、[UVM 验证审查基线](skills/sugar-digital-ic/references/uvm-verification.md) 和[工具证据指南](skills/sugar-digital-ic/references/tool-evidence.md)，不绑定特定仿真或形式验证工具。只画架构图仍用 `$sugar-architecture-ic`。

## 带文档的设计访谈

只想在对话中把想法问透，用 `$sugar-grill-me`。运行 `python3 tools/install.py --skill sugar-grill-me` 可预览它和必需依赖 `sugar-grilling`。

使用 `$sugar-grill-with-docs` 按依赖顺序确认设计选择，澄清术语并按需记录 ADR。分轮访谈和领域建模规则已随套件提供。

`$sugar-grilling` 可单独用于分轮提问，`$sugar-domain-modeling` 可单独维护术语表和 ADR。使用 `$sugar-grill-with-docs` 时请同时安装这两项依赖。

开发、验证、依赖闭包和发布入口见 [工程指南](docs/engineering.md)。

项目记录统一使用 SPEC、TODO、ISSUE、ADR 和项目唯一 GLOSSARY.md，沿用已有路径与格式。任务交接更新 TODO，启用 Spec 登记后按项目约定分流缺陷并引用验收证据，重要取舍归 ADR，原始验证证据按任务保存并由记录引用。

## 个人技能安装与更新

统一使用 ~/.agents/skills。先运行 python tools/install.py 预览，再加 --apply。已有内容不同，用 --update 预览备份替换计划，核对后加 --apply。旧版保存在目标技能父目录旁的 sugar-backups，不进入技能发现目录。CODEX_HOME 不影响默认位置。显式传入旧 ~/.codex/skills 或 CODEX_HOME/skills 时也转到统一目录。

检测到旧目录中的同名副本或联接时，报告路径并停止，先移出技能目录备份。安装不创建目录联接。更新逐技能暂存并校验，旧版备份后整目录替换，失败恢复。不合并已删除文件，拒绝符号链接和目录联接。

