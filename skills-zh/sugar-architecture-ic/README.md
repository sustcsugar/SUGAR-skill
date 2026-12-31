# sugar-architecture-ic

> **统一硬件语义模型，统一绘图编译过程，统一视觉表达能力，按需配置交付形式。**
>
> 工程设计、架构分析、技术评审、产品手册和学术出版属于不同的使用场景。它们共享相同的硬件设计事实、图形组件、布局算法、布线算法和场景模型。
>
> 使用场景决定信息抽象程度、视觉主题、版面约束和验收标准。输出格式决定最终交付载体。所有绘图能力均可独立组合。
>
> **每一张硬件架构图都应具备工程级的可编辑性、设计级的语义准确性和出版级的视觉表达质量。**

## 视觉与交付原则

> **视觉主题决定图形如何设计，颜色方式决定色彩如何呈现，质量约束决定结果如何验收，编辑权限决定用户能够执行哪些操作，输出格式决定最终如何交付。**
>
> 所有配置共享同一份硬件语义、同一套绘图引擎、同一个场景模型和同一个交互界面。
>
> 任何视觉主题均应支持编辑，任何架构图均应支持印刷预览，任何交付形式均不得改变硬件设计事实。

[查看器、Academic 规范与灰度验收](references/appearance.md) · [可复验的完整示例](../../skills/sugar-architecture-ic/examples/cells/unified.json)

## 设计原则

交付新图时从项目根按 [资产位置](SKILL.md) 使用 `finalize 输入路径 --task 任务名`。[检查与交付](references/quality.md)说明如何沿用已有分类目录。下面的显式 out 路径演示兼容模式，仅在独立试验目录使用。

> **以硬件拓扑为结构事实来源，以用户意图为抽象依据，以确定性算法完成视觉表达，以可执行的约束验证交付质量。**
>
> AI 负责理解设计语义、识别架构特征、组织信息层次并推荐表达策略。用户负责确认设计范围、抽象层次和视觉偏好。绘图编译器负责实例变换、空间布局、网络布线、图形渲染及一致性验证。
>
> 所有视觉抽象均应保持硬件语义的完整性、准确性和可追溯性，使同一份硬件拓扑能够稳定生成适用于体系结构分析、微架构设计、工程评审及学术出版的多层次架构插图。

**SUGAR 套件 · 由 Skill 驱动的轻量级硬件架构绘图编译器**

同一组八路计算单元，在系统总览中可以压缩成一个模块，在微架构图中可以画出每一路，并展开其中一路的处理过程。无论哪种表达，八路独立数据、共享坐标和实例顺序都应可追溯。

## 从设计到插图

1. 从 RTL 或设计说明提取模块、实例、职责与不确定项。用户确认清单后才建立拓扑。
2. 在 `modules.json` 保留清单，在 `topology.json` 记录包含树和有向网络。先选图种与布局，再逐组确认重复实例的表达。
3. 将拓扑投影为可见节点和网络。布局引擎计算坐标，布线器生成路径，校验器检查几何和语义。
4. 默认只交付一份可编辑 HTML。微调并确认画面后，从该页面导出只读 HTML、SVG、PDF、PNG 或 IR。需要多份文件时再显式指定批量导出。

## 一份可编辑图稿，按需导出

```sh
node bin/hwdiagram.mjs finalize examples/cells/unified.json out/architecture.html
```

打开 architecture.html，点“Edit”（编辑），修改名称后点“Apply”（应用），完成移动和布线后点“Done”（完成编辑）。确认主题、颜色、实例展开状态和图层。需要指定版宽时点击“Preview”进入印刷预览，在预览状态点击“Export”（导出），从下拉菜单选择下列操作。按 Esc 或点击外部可关闭菜单。

| 操作 | 结果 |
|---|---|
| Save HTML As（另存 HTML） | 可继续微调的独立副本 |
| Export Read-Only Page（导出只读页） | 保留当前视图和查看功能，禁用结构编辑。文件仍含 IR |
| SVG / PNG×2 | 当前画面的矢量图或双倍像素图，去掉选择框、拖拽手柄等界面元素 |
| PDF | 打开浏览器打印对话框，选择“另存为 PDF”，使用实际大小，关闭页眉页脚 |
| Save IR（保存 IR） | 可重新编译的设计数据，保留完整网络、编辑记录、图层可见性和当前版宽 |

缩放和平移仅影响浏览。导出使用完整画布。批处理需以最后保存的 IR 为输入，浏览器的未保存修改不会回写原始文件。遵循已确认视图的交付流程。

```sh
node bin/hwdiagram.mjs finalize design.json out/review.html --export readonly,svg,pdf,png,json,report
```

仅指定 readonly 时只读页使用输出参数中的文件名。同时选择 html 和 readonly 时，后者使用 .readonly.html 后缀。

## 六个独立配置维度

Hardware Architecture IR 中的 IR 全称为 Intermediate Representation，即中间表示。新图使用 version 3。模块、端口和网络只声明一次。切换交付格式不会重算拓扑。

| 维度 | 配置 | 决定什么 |
|---|---|---|
| 绘图类型 | `drawing.type` | 记录图要回答的问题，如系统边界、微架构、流水级或时序。与确认的视图核对 |
| 布局 | `layout` | 网格、层次、阵列、总线、流水线、归约树、分区、周期矩阵或自由坐标 |
| 实例表达 | `representation` | 按组选择全部展开、堆叠实例、首尾实例与省略号、阵列、单块聚合、阵列加局部放大 |
| 视觉设计 | `theme`、`colorMode` | 主题独立于彩色、灰度、纯黑白输出 |
| 质量约束 | `quality` | 保留语义、拓扑与几何检查，按需增加版宽、字号、线宽、交叉、浏览器测量和灰度预览 |
| 交付配置 | `export`、`permission` | 同一次编译可同时交付交互图、静态图和可复验数据 |

[统一 IR 配置说明](references/unified.md) · [四路计算单元完整示例](../../skills/sugar-architecture-ic/examples/cells/unified.json)

| 设计问题 | 可用能力 |
|---|---|
| 模块归属和资源数量 | 嵌套分组、网格、实例展开、聚合、堆叠、首尾省略 |
| 哪些运算并行 | 阵列、局部详图、广播主干、接口聚合 |
| 数据如何逐拍推进 | 多泳道流水线、周期矩阵，内部索引 0 对应 T1 |
| 图层如何合成 | 有序平衡归约树，保持前景、背景操作数顺序 |
| 电路与接口如何表达 | 逻辑门、时钟、存储、计算、AMBA 等组件，支持旋转和镜像 |
| 插图能否缩放到目标版宽 | 字号、线宽、文字边界、交叉、碰撞与灰度预览 |

统一 HTML 查看器支持印刷预览、灰度自动检查和 [图层筛选](references/layers.md)。套件内可显式调用 `$sugar-grill-with-docs` 开展分轮设计访谈。

## 组件库

[76 个组件与引脚](references/components.md)共用 SVG 绘制代码和方向变换。组件符号、实例表达和主题可以分别选择。

| 设计意图 | 符号选择 |
|---|---|
| 队列、暂存、后进先出 | `fifo`、`buffer`、`stack`。逻辑缓冲门用 `buf` |
| 扫描行与局部窗口 | `line_buffer`、`window_buffer` |
| 交替读写、地址回绕、多体并行 | `ping_pong_buffer`、`circular_buffer`、`multi_bank_sram` |
| 逐拍移位、组合移位 | `shift_register`、`barrel_shifter`。桶形移位器需要输出寄存时另接 `reg` |

在 modules 中指定 symbol。固定引脚可用端点名或 fromPin、toPin 指定。槽数和 bank 数仅作示意。`symbol=stack` 表示后进先出存储器，堆叠实例由实例表达配置决定。

## 统一编译流程

```mermaid
flowchart TD
    T[确认模块清单和拓扑] --> I[Hardware Architecture IR]
    I --> V[校验语义并投影实例]
    V --> L[布局与端口定位]
    L --> R[网络布线]
    R --> S[场景与实例映射]
    S --> Q[几何检查和按需印刷检查]
    Q --> G[SVG 渲染]
    G --> H[默认交付一份可编辑 HTML]
    H --> A[确认编辑结果与当前视图]
    A --> O[只读 HTML / SVG / PDF / PNG / IR]
    G -->|显式指定批量导出| J[交付文件与检查报告]
    H -->|修改并重新编译| I
```

[四路 PE 示例](../../skills/sugar-architecture-ic/examples/cells/instances.json)把四个真实实例显示为一组，保留八条独立连接。打开 HTML 后点“Edit”（编辑），在“Instances”（实例）中选择表达方式。双击成员或实例组可快速切换。“Save IR”和“Save HTML As”均保留当前显示选择。

## 编译和复验

新绘图在独立目录维护 modules.json、topology.json、session.json。按 [决策步骤](references/planning.md) 记录每轮确认，交付时使用 author。原样重建用 --mode rebuild。未绑定确认记录的历史图稿仍可 validate。内置示例允许直接复验。

按需生成无坐标的 visual.json 以及记载模块、单元和端口位置的 layout.json，同时输出 scene.json 和 report.json。报告提供几何指标和人工复核提示。分支和反馈的局部展开采用逐网关系表。

用 `node bin/hwdiagram.mjs template mesh mesh.json --size 4` 生成参考输入，再用 validate 检查。支持 mesh、ring、systolic、crossbar、memory-bank、gpu 和 butterfly。前六种尺寸 2 至 8，蝶形支持 2 或 4 路。交叉开关是接口级示意，GPU 是计算簇及缓存示意。模板假设须先与实际设计核对，不能作为用户批准的拓扑。

## 快速验证

从技能目录运行，使用 Node.js 18+。完整导出需 Playwright 和 Chromium。先检查 `node --version`：没有 Node 18+ 时应在分析或编译前停止，不得用手写 SVG 或未经校验的 HTML 替代；明确标注的 Mermaid/ASCII 讨论草图不属于交付物。没有 Playwright 或 Chromium 时，在未要求浏览器/栅格化门槛的前提下仍可生成可编辑 HTML、SVG 和 IR，但浏览器测量及 PDF/PNG/灰度导出会被阻塞。以下命令复验已有样例。

```sh
node bin/catalog.mjs out/library
node bin/hwdiagram.mjs finalize examples/cells/unified.json out/unified.html
node bin/hwdiagram.mjs validate examples/dma/architecture.json
node bin/hwdiagram.mjs finalize examples/dma/architecture.json out/dma.html
node tests/representation.test.mjs
```

[绘图入口](SKILL.md) · [范围与拓扑](references/planning.md) · [实例表达](references/representation.md) · [论文验收](references/publication.md)

版宽下 8 pt 字号和 0.5 pt 线宽是本项目默认阈值。实测结果还需结合投稿要求和人工阅读检查。绘图校验不承担 RTL 等价、CDC 或 STA 签核。

`$sugar-grilling` 可单独用于分轮提问，`$sugar-domain-modeling` 可单独维护术语表和 ADR。使用 `$sugar-grill-with-docs` 时请同时安装这两项依赖。

## 多布局工作区

在 IR v3 设置 workspace: true，使用命名视图、运行时布局切换、Panel 层次折叠、独立实例显示、布局编辑与完整 HTML 保存。旧单图兼容原有编辑方式。复杂网络自动布线失败时，可确认基于已验证路径的备选排布。详见 [统一 IR](references/unified.md) 和 [层级交互](references/hierarchy.md)。
