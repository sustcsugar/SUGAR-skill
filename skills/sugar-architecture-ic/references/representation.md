# 重复实例与局部展开

适用于 publication v2 的块。新设计先完成清单和视图选择。将视图的 repeat 按模块类型填写，在对应块上增加 representation。members 顺序来自清单及设计语义。布局算法在指定外框内分配单元，外部连线终止在组边界。不要把聚合端口解读为内部各路短接。

```json
{
  "id":"pipe","type":"compute","label":"OSD_PIPE",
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

旧选项 all、ends、array-detail 分别对应 expanded、ellipsis、array 加 detail。旧 v1 的 repeat 保留原有展开语义。省略号保留在场景中，不能删除隐藏的真实实例。网格按单元长宽比偏差与空格比例之和最小选列，默认目标 1.5。尺寸不足时增大外框或换视图，不减小字号。

detail 可用于任何块。目标应为组成员或单个模块自身。拓扑中按数据顺序给出直属子节点和相邻边，节点需提供 label。当前自动提取单链，含分支的内部架构使用单独的论文视图。callout 依次测试下、上、左、右，避开模块、文字与布线，空间不足时追加 panel。inset 省略引导线。panel 强制独立分图。引导线没有 data-net 属性，详图节点引用主图实例，不计入主图实例数量。

[表示配置](../schemas/representation.schema.json) 和 [拓扑结构](../schemas/topology.schema.json) 提供编辑器提示。运行时由 JS 校验顺序、接口、引用和几何。场景 visuals 保存可见单元与 sources，nets 保存逻辑通道，details 记录展开位置。自动验证不替代核对设计说明。

在技能目录运行 `node tests/representations.mjs out/comparison` 可生成五种视图。随后用 `node bin/hwdiagram.mjs validate out/comparison/array.ir.json --contract examples/osd/contracts/01.json` 复核。样例清单从既有图稿构造，仅作回归夹具。新项目必须独立核实原始设计。
