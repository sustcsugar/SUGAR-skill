# 重复实例与局部展开

先区分器件与视图。`symbol: "stack"` 是 LIFO 器件，两种模式都支持。`representation: {"mode":"stack"}` 将 members 中的多个真实实例画成一组错层轮廓，仅 V2 支持。

拓扑视图选了 stack 而 V1 的 repeat 展开为逐个节点时，checkView 会报 R006。将 members 和 representation 直接写入 V1 模块会报 S_FIELD。请保留真实实例与连接。同时需要两种产物时，分别建立逐路展开的工程视图和堆叠的论文视图，记录各自的展示选择。

以下配置适用于 publication v2 的块。新设计先完成清单和视图选择。将视图的 repeat 按模块类型填写，在对应块上增加 representation。members 顺序来自清单及设计语义。布局算法在指定外框内分配单元，外部连线终止在组边界。不要把聚合端口解读为内部各路短接。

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

[表示配置](../schemas/representation.schema.json) 和 [拓扑结构](../schemas/topology.schema.json) 提供编辑器提示。运行时由 JS 校验顺序、接口、引用和几何。场景 visuals 保存可见单元与 sources，nets 保存逻辑通道，details 记录展开位置。自动验证不替代核对设计说明。

在技能目录运行 `node tests/representation.test.mjs`，验证投影与详图布局。
