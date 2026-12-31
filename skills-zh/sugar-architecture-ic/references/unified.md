# Hardware Architecture IR · version 3

结构事实来自已确认的 modules.json 和 topology.json。每份 [IR](../../../skills/sugar-architecture-ic/schemas/architecture.schema.json) 对应一个 viewId。title、modules 和 connections 必填。模块放在 modules 中，连接使用真实端点，分区和泳道按 ID 引用模块。布局、显示与输出配置不得覆盖已确认的连接。

## 最小示例

```json
{
  "version": 3,
  "title": "Read path",
  "drawing": {"type": "datapath"},
  "layout": {"type": "pipeline"},
  "modules": [
    {"id":"src","type":"memory","label":"Buffer","ports":[{"id":"Q","side":"right","direction":"out"}]},
    {"id":"dst","type":"compute","label":"Compute","ports":[{"id":"D","side":"left","direction":"in"}]}
  ],
  "connections": [{"id":"read","kind":"data","from":"src.Q","to":"dst.D","main":true}],
  "representation": {},
  "theme": "academic",
  "quality": {"publication":true,"printWidthPt":420,"maxMainPathCrossings":0},
  "export": ["html"]
}
```

## 配置规则

1. drawing.type 记录视图意图。可选 architecture、system、soc、ip、microarchitecture、datapath、pipeline、timing、memory、bus、interconnect、array、gpu、clock-reset、reduction。图种不隐式选择布局。
2. layout.type 选 grid、hierarchy、array、bus、pipeline、reduction、panel、timing 或 free。自动布局共用网格计算，hierarchy 由嵌套 modules 建立层次，array 根据实例数选列，bus 为总线独占一行，pipeline 默认单行。layout.columns 可明确列数。free 需要 canvas 和模块 box。分区用 width、height 及 layout.panels，每个分区用 layout 指定算法，blocks 或 lanes[].cells 引用模块 ID。单分区也可直接在 layout 放 blocks、stages、lanes、inputs 或 rows。[分区与时序参数](publication.md)
3. representation 用组 ID 映射到显示配置，如 `{"cluster":{"mode":"stack"}}`。在 modules 的 repeat、members 或 instanceGroups 中保留数量与成员。按需选择 expanded、stack、ellipsis、array、collapsed、array-detail。自动放大指定 target，分区详图提供 detail 节点与连接。display 保存编辑器的临时显示选择。[实例映射](representation.md)
4. [视觉与交付规范](appearance.md) 中的 colorMode 可取 color、grayscale、bw。theme 选 paper、night、mono、academic、manual 或自定义对象。例如 `{"bg":"#ffffff","compute":["#daeefa","#195080"]}`，未指定的颜色继承 paper。
5. quality 始终执行结构、语义和几何校验。publication 启用印刷默认值和浏览器测量，可分别覆盖 printWidthPt、minFontPt、minStrokePt、maxHeightPt、maxCrossings、maxMainPathCrossings。browser 可单独要求浏览器测量。grayscale 生成灰度预览供人工检查，保留文件需在 export 选 gray。validate 仅执行静态检查，finalize 执行所需的浏览器步骤。
6. export 默认为 ["html"]，仅在需要批量输出时显式填写非空列表。html 使用 permission 指定的 editable 或 readonly 权限，readonly 强制生成只读副本，同时选择时只读页后缀为 .readonly.html。svg、pdf、png、gray 导出图像，json、scene、visual、coordinates、report 分别导出 .ir.json、.scene.json、.visual.json、.layout.json、.report.json。命令行 --export svg,pdf 临时覆盖列表。输出参数 out/name.html 只指定目录与文件名前缀。

## 编辑与兼容性

用“Edit → Edit IR”调整全部维度。修改失败时保留上一份有效图。自由画布和自动端口布局支持拖入、删除和逐路布线。存在分区、时序或专用网络时，结构修改使用 IR 编辑器，防止自由画布转换丢失泳道和广播信息。编辑后保存 IR，重新 finalize 验证实际版宽、字形与文件。

V1、V2 输入由读取器迁移，未指定导出列表时也只生成可编辑 HTML。visibility 记录八个图层的布尔开关，隐藏图层不会删掉模块或连线。浏览器保存 IR 时重置为单页交付，避免继承上一次 CLI 批量导出清单。新图与导出的 IR 均使用 version 3。旧图的独立只读页可用 --export html,readonly,svg 改成交互与只读并存。参考[完整示例](../../../skills/sugar-architecture-ic/examples/cells/unified.json)。

## 多布局工作区

顶层 workspace: true 启用布局工作区，在原 IR v3 模型之上保存独立命名视图和每个布局的状态。现有 IR 不含该字段时仍可按旧编辑器兼容打开，用户选用新布局后进入工作区。共享模型保留模块、硬件父子关系、真实端口和连接；坐标、途经点、布局分区、展示分组、折叠与实例表达归展示状态。在顶部视图下拉菜单中管理命名视图；整理区域、整理布局和重置布局仅在编辑模式显示。空间不足且当前布局可扩容时，状态栏提供扩大区域。用页面控件编辑布局，不通过网页改变硬件模型。另存 HTML 包含所有视图、布局状态和当前指针；图片保留当前画面。导入可解析的旧 JSON 或 HTML 可将原布局作为初始视图。

复杂聚合网络若自动排列或重新布线失败，可以在用户确认后采用已验证 Panel 路径的坐标变换备选排布；此时网页明确标识备选排布。此能力用于可读和可追溯的展示，不能视为任意布局算法都已成功自动布线。
