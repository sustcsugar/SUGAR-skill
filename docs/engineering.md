# SUGAR 工程指南

从仓库根运行 Python 3.10+ 和 Node.js 18+。Python 依赖见 tools/requirements.txt。完整检查还需要本地 npm playwright 和 Chromium。可设置 NODE_PATH 和 CHROME_PATH，或安装 Playwright 自带 Chromium。

| 命令 | 用途 |
|---|---|
| python tools/doctor.py | 检查运行环境和模块解析 |
| python tools/translations.py | 只读检查双语对照、共享实现、导航、依赖和待复核项 |
| python tools/check.py --quick | 双语同步、注册表、上游指纹、边界、Python 及 Node 单元测试 |
| python tools/check.py --full | 加测组件库、HTML 编辑、图层、参考拓扑及 PDF |
| python tools/check.py --benchmark | 仓库级硬件基准，和发布检查分开 |
| python tools/check.py --release | 完整检查、重建手册、发布包解压测试、校验清单 |

CI 对提交和合并请求运行发布和项目基准。手动开发先运行 quick，必要时通过 Git 的 core.hooksPath 启用 .githooks。不要将个人机器路径写入仓库。

## 技能语言与向后兼容

以 skills/ 中的英文技能源码为准。保留项目原有语言、名称和记录标识。旧待办可继续使用中文字段，中英文状态、类型、规格关联及空字段边界由 tests/test_spec_lifecycle.py 检查。脚本只在明确授权写入时创建草稿或重建视图。新生成的标题与索引表头为英文，历史记录正文和状态值按原文保留。

硬件绘图使用组件键和 glyph 选择图元，分类名称用于展示。改动分类时在图鉴和编辑器检查英文与旧中文关键词、时钟周期、实例与端口、编辑保存、灰度和导出。测试使用同一份输入，分开比较画布与查看器控件。

数字 IC 和 Verilog 技能引用公开标准、风格指南和诊断手册。仓库包含评审问题与通用示例，标准原文和外部工具不随技能分发。项目要求和核准的豁免优先。规则编号属于本套件，正式引用应核对适用版本、来源和许可。术语模板沿用本项目在 20f9fe3 引入的单表约定。英文表头和示例属于本地适配，清单指纹只校验本地内容。

Token 报表使用本机选定的 DSH 日志。明文 JSONL 只需 Python 3.10+。压缩日志使用 Python 3.14+ 内置模块或早期版本已有的 zstandard。套件开发依赖会为旧版 Python 声明压缩库。快速检查调用 scripts/test_report.py 的合成样本，覆盖默认代号、工作区范围、重复与损坏事件、数量单位和压缩依赖。禁止将个人日志、标识符映射和本机绝对路径写入公开示例。手册源文件修正后重建站点，站点测试会检查常见工作站路径和私人会话链接。

## 双语维护流程

[中文对照索引](../skills-zh/README.md)链接到每项的中英文入口。`skills.json` 是唯一注册表。`skills/` 保存英文入口和唯一一份可执行实现。`skills-zh/` 只供查阅，不能作为安装、迁移或打包源。直接使用原有 `python tools/install.py` 命令即可。两种语言的项目记录和请求都交给同一份英文技能处理。

1. **新增。** 在 `skills/<名称>/` 增加入口、`agents/openai.yaml`、文档、模板和运行文件。按原流程注册必需依赖、可选依赖和组合，更新导航、手册、站点、测试。在 `skills-zh/<名称>/` 用同名相对路径补齐 Markdown、宿主元数据和可翻译模板。按现有入口在元数据后加中文对照提示，链接英文入口与中文索引。有 `LICENSE` 的技能还需链接原许可。在中文索引加入两个入口，并在两份 `sugar-go/SKILL.md` 中写清用途与边界。
2. **修改。** 同一变更中同步两种语言的说明和模板，保持命令参数、技能名、调用策略、依赖、表格字段、验收条件及规则编号一致。中文文档互相链接，指向脚本、RTL、图例或 Schema 时用可直接打开的相对路径链接 `skills/` 中的原文件。不要复制代码、测试或可重新生成的输出。接口和宿主元数据沿用每个标量一行的格式，文档使用行内 Markdown 链接。新增可翻译的数据模板时，在 `tools/translations.py` 登记并验证行为不变量。例如排期模板允许翻译任务标题及资源名，须保留任务、依赖、资源映射和时间约束。
3. **复核。** 运行 `python tools/translations.py` 查看缺失、断链或未复核的文件。检查 `git diff` 及新增文件，逐项比对两种语言的实际含义、示例和运行效果。检查器按文件记录英文、中文、注册依赖与共享文件的 SHA-256，统一 CRLF 和 LF。摘要只记录复核基线，不能替代语义审校。共享代码、测试、示例、许可变化也需复核受影响的说明。
4. **确认。** 完成复核后执行 `python tools/translations.py --review sugar-go`，将示例名称替换为实际技能，可重复传入 `--review`。如果仅改实现、英文勘误或其他无需改中文的内容，逐项确认不影响中文后，限对应技能追加 `--unchanged`，在变更说明写清理由。命令仅更新所选技能的 `tools/translation-review.json` 条目。其他待复核项仍使检查失败。删除或改名时同步处理两份目录、引用与注册，并显式复核旧名及新名。禁止在 CI 中自动接受更新。
5. **验证。** 再次运行 `python tools/translations.py` 和 `python tools/check.py --quick`。涉及页面时重新构建并核对站点，按需运行完整和发布检查。CI 先独立检查中文对照，发布流程中的快检也执行相同规则。将双语内容、共享实现、测试和变动的摘要一并提交。

## 硬件组件与跨模式验收

从 [硬件编译器 README](../skills/sugar-architecture-ic/README.md) 进入。以下路径相对 skills/sugar-architecture-ic。

**视觉主题决定图形如何设计，颜色方式决定色彩如何呈现，质量约束决定结果如何验收，编辑权限决定用户能够执行哪些操作，输出格式决定最终如何交付。**

所有配置共享硬件语义、编译器、场景与交互界面。任一主题均支持编辑，任一架构图均支持印刷预览。交付形式不得改变硬件事实。维护 [查看器与学术视觉规范](../skills/sugar-architecture-ic/references/appearance.md) 时，保持 engine/delivery.mjs 使用同一 HTML 模板。颜色转换在 SVG 渲染末端执行，禁止用整页滤镜代替矢量颜色转换。新增主题或权限须复验 tests/appearance.test.mjs 和 tests/editor.cjs，覆盖端点、布线路径、灰度风险、预览尺寸以及只读副本。

默认交付只生成一份可编辑 HTML。所有额外产物由用户从确认后的画面导出，或在 CLI 中显式指定 --export。维护 tests/exports.test.mjs 和 tests/export-view.cjs，验证干净目录中的默认文件数、只读页与 IR 重编译的 SVG 一致性、PNG 内容、PDF 版宽、可见文字和图层状态。回归测试显式列出需要的文件，不依赖旧目录残留。

1. 在 engine/model/library.mjs 注册 symbol、类型和有序引脚，同步 schemas/architecture.schema.json、[组件表](../skills/sugar-architecture-ic/references/components.md)及手册数量。当前共 76 项。
2. 在 engine/render/symbols.mjs 绘制一次。所有布局都用 engine/render/svg.mjs 的 blockRenderer。engine/render/components.mjs 调用共享方向变换和 anchors，按逻辑引脚连接。engine/representation/scene.mjs 统一实例投影、映射和路径索引。tests/instance-scene.test.mjs 校验成员顺序、隐藏连线和跨布局投影。tests/editor.cjs 复验切换、编辑与保存。
3. quick 运行 tests/publication-symbols.test.mjs。对五个旋转输入和三种镜像状态的组合，比较 Paper 主题下的 SVG 组件片段和引脚位置。0° 与 360° 分别测试。当前共 1,140 组。
4. full 运行 tests/library.cjs，在相同画布下逐像素比较两张 storage 示例的十个组件，排除页标题。检查存储图 PDF 的最小字号、字体嵌入与位图。人工复核灰度辨识度和硬件含义。
5. release 包含 full。核对整包、独立技能包与 hardware-design 组合包内的组件适配器、主题和示例，解压后重跑跨布局测试。项目基准仍单独运行。

## 网站与离线手册

修改网站前先阅读[网站视觉与交互规范](site-design.md)，对照桌面和手机基准图。发布检查会验证实际渲染及交互。

红色纸雕、材料导航和全屏画廊来自 tools/art 下的 page.html、geometry.js、paper.js 和 motion.js。编辑源模板和 tools/ui.js，再由 tools/build.py 同步生成 SUGAR-site/index.html 与 outputs/SUGAR.html。不要手改生成页面。发布时用 tools/site-test.cjs 检查四种屏宽、导航、目录、画廊及搜索。截图输出到 outputs/site。

## 发布与来源

skills.json 声明必需依赖 required、可选依赖 optional 和组合 bundles。使用 python tools/install.py --skill sugar-architecture-ic --with-optional 预览闭包，或 --bundle hardware-design。增加 --apply 才执行，不自动覆盖已有不同版本。单技能包和组合包均包含递归解析的必需依赖。

通用样例放在技能目录内。独立基准放在 benchmarks/hardware/项目名，项目私有数据放在受 Git 忽略的 projects。仓库中已有的通用示例仅按 tools/release.py 白名单发布。禁止将客户资料置于任何发布路径，合并前人工核对来源、再分发许可、隐私和硬件语义。自动检查不能证明文件不含敏感信息。

[上游清单](../vendor/manifest.json) 记录上游名称、可复核的对照版本 `reference`、许可原文 `license_url` 和本地文件标准化换行后的 SHA-256。`version` 仅在能确认实际导入版本时填写。访谈、追问和领域建模四项对照 [Matt Pocock 的技能库](https://github.com/mattpocock/skills/tree/1fffdf0c54d934d4cde43044cdf7477ec5284dfd/skills)，目标复述对照 [Lauren Tan 的 pstack](https://github.com/cursor/plugins/tree/6806285baa693aa11896f68bdb1b9d12d54ff779/harness/pstack/claude-code/skills/in-your-own-words)。这些上游文件以 MIT 授权。保留每个技能目录内的 `LICENSE`，使单独安装、组合包和整包均携带声明。项目采用带前缀的技能名与显示名、显式依赖和单表术语约定。这些许可只适用于对应上游材料。

新引入第三方材料前核实授权并随代码保存相应声明。升级时从可信上游逐项比对，替换技能名和必需调用名，保留领域建模技能的一份项目术语表和带前缀索引约定，对需要资产约定的入口保留 `Call the Skill tool for "sugar-assets".` 和对应 required 依赖，审查后更新指纹。上游 grill-with-docs 保留 disable-model-invocation，官方 quick_validate 不接受此字段。保留原文的例外不能表述为官方校验通过。

dist/CHECKSUMS.sha256 列出当前发布的版本化套件、网站部署包、独立包和组合包。旧 outputs 下手工归档仅用于追溯，不是发布入口。按清单选择文件，不发布整个工作目录。

## 人工复核

先对照模块边界、广播与独立数据、顺序和时钟域，再按目标版宽检查彩色和灰度图。核对 report.review 的行间距、象限分布、绕行和主路径。空白多或折线多是复核线索，不能取代对阅读顺序、语义和主次的判断。

## 项目记录一致性

技能共享 SPEC、TODO、ISSUE、ADR 模板，术语沿用项目唯一 GLOSSARY.md。进展、交接更新 TODO，重要取舍归 ADR。项目选择启用需求登记时，明确改进、行为偏差和验收证据按 [Spec 生命周期](../skills/sugar-assets/references/spec-lifecycle.md)处理，已有 ISSUE 可引用为证据。保留原始日志与业务数据，按任务保存并引用。历史 examples 中的工作单仅供回归追溯。tests/test_kit.py 检查重复模板和已移除脚本不得重新进入技能发布目录。

## 平台与工作流程边界

通用技能通过项目配置和对应集成技能访问外部系统，平台命令、账户与目录约定由实际项目提供。技能按目标及已有材料组合，品牌五语义与技能执行顺序分开维护。首页保留 Situate、Understand、Ground、Act、Refine 及 SUGAR 展示，技能按目标和已有材料灵活选择。

## 个人技能安装与更新

统一使用 ~/.agents/skills。先运行 python tools/install.py 预览，再加 --apply。已有内容不同，用 --update 预览备份替换计划，核对后加 --apply。旧版保存在目标技能父目录旁的 sugar-backups，不进入技能发现目录。CODEX_HOME 不影响默认位置。显式传入旧 ~/.codex/skills 或 CODEX_HOME/skills 时也转到统一目录。

检测到旧目录中的同名副本或联接时，报告路径并停止，先移出技能目录备份。安装不创建目录联接。更新逐技能暂存并校验，旧版备份后整目录替换，失败恢复。不合并已删除文件，拒绝符号链接和目录联接。
