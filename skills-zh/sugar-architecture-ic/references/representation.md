# 重复实例与局部放大

先确认模块清单、视图及每组实例的显示方式。两个输入格式都通过同一套实例投影、成员校验和场景映射。名称按下表向用户展示，右侧仅供读写旧图和 IR。器件库中的同名 stack 表示后进先出存储器，与重复实例无关。

| 用户选择 | 内部 mode | 如何阅读 |
|---|---|---|
| 堆叠实例 | stack | 前景块标数量，背后错位显示轮廓，无外框 |
| 首尾实例与省略号 | ellipsis 或 ends | 省略符仍持有所有中间实例 ID，至少三个成员 |
| 阵列加局部放大 | array-detail | 高亮目标，另画对应详图 |
| 全部展开 | expanded 或 all | 自动布局逐个显示真实模块，分区布局在组内逐格列出 |
| 单块聚合 | collapsed | 单块标实际数量 |
| 阵列 | array | 按有序成员列表填充网格 |

## 自动布局与编辑

[四路 PE 示例](../../../skills/sugar-architecture-ic/examples/cells/instances.json)用顶层 instanceGroups 引用已定义的同级同类叶节点，保留原始坐标、独立端口与路径。也可在单个模块上用 repeat 或 members 声明同构实例，二者互斥。repeat 产生 pe[0] 等稳定 ID，members 直接使用给定 ID。未指定表达时默认展开。不同实例组不能共用成员。

```json
{"id":"pe","type":"compute","label":"PE","repeat":4,"representation":{"mode":"stack"}}
```

进入“Edit”（编辑）。可在左栏选择实例组或勾选已有模块分组。双击切换展开与折叠。选择阵列加局部放大后可指定真实成员，画布下方呈现该成员的放大图。IR 用 target 指定初始放大成员。展开后可编辑物理端口、途经点或删除具体实例。折叠时拖动整组同时移动真实成员，内部连接仅隐藏，独立外部连接重新布线。若空间不足，调整布局或增加间距。

保存 IR 和另存 HTML 均保留 display 中的当前显示状态，基础 representation 仍对应已确认的拓扑。结构编辑会将 repeat 和通配连接物化为明确的 ID 与端点。增删实际成员后应重新确认变更的拓扑，再走交付流程。不能通过显示选项替换硬件事实。

## 共享场景

instances 记录真实 ID、当前可见块 owner 和单元索引 cell。visuals.cells[].sources 记录反向映射。connections 逐条保留逻辑端点，paths 字段索引场景中的几何路径。internal 表示组内隐藏连接。折叠只改变可见性，不短接通道。场景按需保存物理坐标、文字与检查信息。

## 分区配置

将视图的 repeat 按模块类型填写，在对应块上增加 representation。members 顺序来自清单及设计语义。布局算法在指定外框内分配单元，外部连线终止在组边界。

```json
{
  "id":"pipe","type":"compute","label":"Compute",
  "members":["pipe7","pipe6","pipe5","pipe4","pipe3","pipe2","pipe1","pipe0"],
  "x":177,"y":162,"w":108,"h":44,
  "representation":{"mode":"array","prefix":"P","order":"row-major"},
  "detail":{"mode":"callout","target":"pipe7","placement":"auto"}
}
```

| mode | 参数与含义 |
|---|---|
| expanded | 每个实例一格，逐一显示，外部仍为组接口 |
| collapsed | 单块加数量 |
| stack | visibleLayers 默认 3，offset 默认 [4,-4]，轮廓限制在模块内 |
| ellipsis | head 和 tail 默认 1，direction 为 horizontal 或 vertical，省略符持有全部隐藏 ID |
| array | rows、columns 可选，支持 row-major、column-major、snake |

旧选项 all、ends、array-detail 分别对应 expanded、ellipsis、array 加 detail。旧 v1 的 repeat 保留原有展开语义。省略号保留在场景中，不能删除隐藏的真实实例。网格按单元长宽比偏差、空格比例和归一化曼哈顿距离之和最小选列。可用 affinity 提供实例下标对，例如 [[0,1],[2,3]]，仅用于距离估计，不改动网络，默认目标 1.5。尺寸不足时增大外框或换视图，不减小字号。

detail 可用于任何块。目标应为组成员或单个模块自身。拓扑中按数据顺序给出直属子节点和相邻边，节点需提供 label。单链自动排布为流水线。分支或反馈子图采用独立分图，展示子模块及逐网有向关系表。callout 依次测试下、上、左、右，避开模块、文字与布线，空间不足时追加 panel。inset 省略引导线。panel 强制独立分图。引导线没有 data-net 属性，详图节点引用主图实例，不计入主图实例数量。

[表示配置](../../../skills/sugar-architecture-ic/schemas/representation.schema.json) 和 [拓扑结构](../../../skills/sugar-architecture-ic/schemas/topology.schema.json) 提供编辑器提示。运行时由 JS 校验顺序、接口、引用和几何。场景 visuals 保存可见单元与 sources，nets 保存逻辑通道，details 记录展开位置。自动验证不替代核对设计说明。

在技能目录运行 `node tests/representation.test.mjs`，验证投影与详图布局。
