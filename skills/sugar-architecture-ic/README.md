# sugar-architecture-ic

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
4. 工程模式交付可离线编辑的 HTML 和 SVG。论文模式交付浏览型 HTML、矢量 SVG/PDF、彩色与灰度 PNG、IR、场景和报告。

| 设计问题 | 可用能力 |
|---|---|
| 模块归属和资源数量 | 嵌套分组、网格、实例展开、聚合、堆叠、首尾省略 |
| 哪些运算并行 | 阵列、局部详图、广播主干、接口聚合 |
| 数据如何逐拍推进 | 多泳道流水线、周期矩阵，内部索引 0 对应 T1 |
| 图层如何合成 | 有序平衡归约树，保持前景、背景操作数顺序 |
| 电路与接口如何表达 | 逻辑门、时钟、存储、计算、AMBA 等组件，支持旋转和镜像 |
| 插图能否缩放到目标版宽 | 字号、线宽、文字边界、交叉、碰撞与灰度预览 |

两种 HTML 均支持 [图层筛选](references/layers.md)。套件内可显式调用 `$sugar-grill-with-docs` 开展分轮设计访谈。

## V1 与 V2 共用的组件库

[76 个组件与引脚](references/components.md)共用 SVG 绘制代码。相同尺寸、方向和 Paper 配色下，两种模式使用相同的轮廓、文字和引脚。V1 在 HTML 中切换主题、编辑和另存。V2 采用论文版式，修改 IR 后重新编译。

| 设计意图 | 符号选择 |
|---|---|
| 队列、暂存、后进先出 | `fifo`、`buffer`、`stack`。逻辑缓冲门用 `buf` |
| 扫描行与局部窗口 | `line_buffer`、`window_buffer` |
| 交替读写、地址回绕、多体并行 | `ping_pong_buffer`、`circular_buffer`、`multi_bank_sram` |
| 逐拍移位、组合移位 | `shift_register`、`barrel_shifter`。桶形移位器需要输出寄存时另接 `reg` |

V1 在 modules 中指定 symbol，V2 在面板的 blocks 或流水线单元中指定。固定引脚可通过 V2 的 fromPin、toPin 指定，例如 Q 接 B。图标中的槽数和 bank 数仅作示意。

**重复实例的画法由视图决定。** 两种模式均可选择堆叠实例、首尾实例与省略号、阵列、单块聚合和阵列加局部放大。V1 进入编辑布局后可动态切换。详见[实例表达](references/representation.md)。

在技能目录复验[工程图](examples/cells/storage.json)和[论文图](examples/cells/storage-paper.json)。V2 导出需要 Playwright 和 Chromium。

```sh
node bin/catalog.mjs out/library
node bin/hwdiagram.mjs finalize examples/cells/storage.json out/storage.html
node bin/hwdiagram.mjs finalize examples/cells/storage-paper.json out/storage-paper.html
```

## 两种模式如何共享实例

```mermaid
flowchart TD
    T[已确认的拓扑与实例顺序] --> V[选择实例表达]
    V --> A[V1 模块与端口]
    V --> B[V2 面板与网络]
    A --> P[共享投影与映射校验]
    B --> P
    P --> E[工程网格与正交布线]
    P --> F[论文分区与专用布线]
    E --> S[共享场景模型]
    F --> S
    S --> H[可编辑 HTML 与 SVG]
    S --> J[印刷检查与 PDF]
    H -->|切换视图保留物理实例| V
```

[四路 PE 工程图](examples/cells/instances.json)把四个真实实例显示为一组，保留八条独立连接。打开 HTML 后点“编辑布局”，在“重复实例”中选择表达方式。双击成员或实例组可快速切换。保存 IR 和另存 HTML 均保留当前显示选择。

## 编译和复验

新绘图在独立目录维护 modules.json、topology.json、session.json。按 [决策步骤](references/planning.md) 记录每轮确认，交付时使用 author。原样重建用 --mode rebuild。未绑定确认记录的历史图稿仍可 validate。内置示例允许直接复验。

论文模式生成无坐标的 visual.json 以及记载模块、单元和端口位置的 layout.json，同时输出 scene.json 和 report.json。报告提供几何指标和人工复核提示。分支和反馈的局部展开采用逐网关系表。

用 `node bin/hwdiagram.mjs template mesh mesh.json --size 4` 生成参考输入，再用 validate 检查。支持 mesh、ring、systolic、crossbar、memory-bank、gpu 和 butterfly。前六种尺寸 2 至 8，蝶形支持 2 或 4 路。交叉开关是接口级示意，GPU 是计算簇及缓存示意。模板假设须先与实际设计核对，不能作为用户批准的拓扑。

## 快速验证

从技能目录运行，使用 Node.js 18+。以下命令复验已有样例。

```sh
node bin/hwdiagram.mjs validate examples/dma/architecture.json
node bin/hwdiagram.mjs finalize examples/dma/architecture.json out/dma.html
node tests/representation.test.mjs
```

[绘图入口](SKILL.md) · [范围与拓扑](references/planning.md) · [实例表达](references/representation.md) · [论文验收](references/publication.md)

版宽下 8 pt 字号和 0.5 pt 线宽是本项目默认阈值。实测结果还需结合投稿要求和人工阅读检查。绘图校验不承担 RTL 等价、CDC 或 STA 签核。

`$sugar-grilling` 可单独用于分轮提问，`$sugar-domain-modeling` 可单独维护术语表和 ADR。使用 `$sugar-grill-with-docs` 时请同时安装这两项依赖。
