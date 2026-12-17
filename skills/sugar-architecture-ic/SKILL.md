---
name: sugar-architecture-ic
description: 从设计说明、RTL 层次或 JSON IR 绘制芯片硬件架构图、GPU/NPU 计算阵列、SoC 总线、IP 内部模块、逻辑门、触发器、时钟单元及数据通路。支持论文插图、广播网络、接口聚合、流水线、归约树、分层视图和出版质量检查。默认生成可离线编辑、保存及导出 SVG/PNG 的 HTML。适用于硬件结构与互联图，不用于软件流程图或物理版图。
---
<!-- SUGAR assets -->
**项目资产约定（独立安装同样适用）**。仅讨论或盘点时在对话交付。写前先查用户指定位置、项目根的 `.sugar/project.md`、项目说明与实际文件，沿用已有入口、格式及外部系统。下文的项目路径均为示例，术语文件名按实际入口解析（含上游根目录示例），冲突、暂缓或失效时先确认，未经同意不迁移、不覆盖无关文件、不修改 Git 忽略规则。缺少配套技能时直接按本段执行。

- 无约定时，正式代码和测试遵循项目结构，TODO、ISSUE、ADR 分别采用 `docs/{todos,issues,adr}/index.md` 和同号详情，规格放 `docs/specs/`，GLOSSARY.md、GLOSSARY-MAP.md、VOCABULARY.md 放 `docs/terminology/`，多领域沿用各自术语入口。按需创建，根目录不散放文件。
- 运行数据按项目根下 `.sugar/<类别>/<技能>/<任务>/` 隔离，技能去掉 sugar- 前缀，新任务使用唯一目录。work 留可恢复源稿和私有会话，outputs 放待交付成果，reports 放报告，cache 仅放可重建数据，tmp 或系统临时目录放一次性文件。个人配置留在用户目录。只将确认归档的成果移交项目，分享前检查嵌入数据和隐私。
- 结束时核对新增和改动，清理本次创建且可丢弃的临时文件，不跟随链接、不清其他任务，保留未交付源稿和用户修改；说明成果路径和遗留项。建议仅忽略上述五类运行目录，保留共享设置可提交。
<!-- /SUGAR assets -->

# 硬件架构图编译器

## 资产位置

从工作项目根运行，bin 使用安装目录绝对路径。默认将模块、拓扑、会话、约束和输入 IR 一起保存在 `.sugar/work/architecture-ic/<任务>/`，下文的设计文件均相对此工作目录。任务名用唯一英文数字短名，可含连字符或下划线。每次交付选新任务名，按[检查与交付](references/quality.md)传入已有项目的目录约定。图鉴也使用独立成果目录。

## 新绘和结构变更的必经步骤

需求含糊、术语冲突或用户要求深入澄清时，显式使用 `$sugar-grill-with-docs`，由该入口协调独立技能 `$sugar-grilling` 和 `$sugar-domain-modeling`。把以下确认节点作为访谈轮次。独立安装时按 planning.md 逐轮给出推荐并等待答复。统一 HTML 页面的文字和连线筛选见 [图层规则](references/layers.md)。

先读 [模块确认与拓扑](references/planning.md)。第一轮只汇总模块清单并请求确认，未获明确同意立即停止。之后落盘包含树和有向连接，展示绘图类型与布局候选及推荐理由，再分析重复实例并逐组询问呈现方式。等用户选定后才写图稿。所有视图共用拓扑。已有明确决定可复用，仅改样式无需重新确认。

时钟周期统一显示 T1、T2、T3…，首个采样点为 T1，间隔按编号之差计算。内部 edge、firstEdge、start 和区间索引从 0 起。跨图同步更新图注及断言，不改 RTL 信号名。

## 实例表达与详图

向用户使用“堆叠实例、首尾实例与省略号、阵列加局部放大、阵列、单块聚合、全部展开”，内部字段仅写入 IR。读取 [实例表达配置](references/representation.md)。按选定策略使用自动布局，在 scene.visuals 核对源实例，检查详图是否回退到独立分图。项目原则见 [README](README.md)。

## 编译配置

先读 [统一 IR](references/unified.md)。新稿统一使用 Hardware Architecture IR version 3。分别确定绘图类型、布局、实例表达、主题、质量约束和导出列表。不要要求用户选择工程或论文模式。根据用途推荐组合，允许修改任一维度。编辑与印刷可以同时交付。按 [视觉与交付规范](references/appearance.md) 分别选择 theme、colorMode、permission 和 export。印刷图核对 report.gray 和目标版宽。只读 HTML 内嵌设计数据，分享前核实披露范围。

用户要求印刷、多视图分解或有序归约时，参考 [版面和出版检查](references/publication.md)。按目标版宽验证，保留原始图稿，明确人工复核状态。

## 绘制与交付

使用 Node.js 18+，基础 SVG 和 HTML 无需安装依赖，浏览器测量与 PDF、PNG 导出需要 Playwright 和 Chromium。以下命令用本技能目录下的绝对路径替换 bin/hwdiagram.mjs，输入输出相对当前工作目录。每份图使用独立输出目录，保留输入 IR。

组件可用 rotation（顺时针 0、90、180、270、360）和 mirror（none、horizontal、vertical）指定方向。先旋转后镜像，保持逻辑端口名称和声明顺序。

绘制具体单元时先查 [组件与引脚](references/components.md)，明确器件种类后设置 symbol。绘制 FIFO、数据 Buffer、Stack、移位寄存器或桶形移位器时，按[存储与移位图例](references/components.md)区分访问顺序和时钟边界。用 `node bin/catalog.mjs 输出目录` 生成可搜索的离线图鉴和全部单件 SVG。参考 [数据通路](examples/cells/datapath.json) 与 [时钟通路](examples/cells/clock.json)。

要求从零编辑时编译 [空白画布](examples/cells/blank.json)。多级 AMBA 互联参考 [协议桥示例](examples/soc/amba.json)，使用 bus 类型和对应 symbol，聚合双向接口用 interface。处理浏览器保存的 IR 时保留 canvas、box、via 和展开后的实例 ID，详见 [编辑与保存](references/authoring.md)。

1. 从已确认的 modules.json 和 topology.json 读取当前视图。标明概念示意或资料来源，未知位宽、协议和数量不补猜。若连接关系缺失，先做明确标注的结构视图，说明哪些内容尚未确认。不能用示例填充项目事实。
2. 阅读 [IR 与布局约定](references/authoring.md)，按需参考 [GPU 层级和阵列](examples/gpu/architecture.json)、[SoC 总线](examples/soc/architecture.json)、[DMA 数据通路](examples/dma/architecture.json)。字段见 [Schema](schemas/architecture.schema.json)。写 UTF-8 JSON 到 design.json，不手写 SVG。
3. 默认仅生成一份可编辑 HTML，省略 export 和 permission。运行 `node bin/hwdiagram.mjs finalize .sugar/work/architecture-ic/demo/design.json --task demo`。只有用户要求额外交付或批量回归时才设置 export 或 --export。非零退出时按 [检查与交付](references/quality.md) 修复 IR 并重跑。不得靠删边、虚构端口、改变数据方向、缩小字体绕过检查。
4. 对照原始资料复核实例数、连接端点与方向。能使用浏览器时查看目标尺寸下的图，检查标签、箭头、共享范围和跨线。区分程序检查、浏览器检查与人工复核。
5. 默认只返回可编辑 HTML 链接，说明未确定信息。用户微调确认后从页面按需导出只读页、SVG、PDF、PNG 和 IR。CLI 再交付时使用已保存的最新 IR，禁止从未编辑的旧输入重建最终文件。编辑时用“另存 HTML”保存可重新打开的副本，用“保存 IR”保留可编译的修改。若用户提供修改后的 IR，保留 edits 和 theme 再编译。

开发验证运行本目录 tests 下所有 *.test.mjs。新图交付前按 planning.md 分阶段写入 session.json，重新编译已交付图使用 --mode rebuild。浏览器集成测试依赖 Playwright，详见检查与交付。
