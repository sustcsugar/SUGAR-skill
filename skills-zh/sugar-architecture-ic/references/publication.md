# 论文图工作流

按已确认的硬件拓扑创建输入，使用统一 IR，将 quality.publication 设为 true。每个视图只回答一个问题。先从设计说明独立整理 contracts 下的约束，再写布局。缺失的参数需标为假设，不要由图形反推设计。保留原始文件，输出到新目录。

## 建模

- 总览展示 panel 中的模块、分区、注释和网络。用 members 折叠同构实例，连接仍可引用成员 ID。展开图另存一份，维持实例次序。用 named 同名标签表达跨区低频控制，明确驱动端和接收端。
- broadcast 展开时使用左侧驱动、右侧接收的一条主干，分支点带圆点。多个接收同一值的端口才可广播。独立数据通道用 bundle 或 interface 聚合，标明 lanes、单通道位宽和 fields。读请求与返回分开注明方向。不要把重复通道误标成共享总线。
- pipeline 按 stages 的 edge 和 weight 分配列，用 lanes 的 cells 指定 col 和 span。数据和有效标记对齐，跨拍操作占多列。局部细节用单独 panel。
- reduction 按输入顺序两两归约，输入数须为二次幂。配置 columns 和 pitch，保持操作数的设计次序。
- timing 对齐事件列和各行持续区间。分开描述像素拍、跨域握手及生效条件。异步等待不能推定为固定数量的像素周期。

## 编译与验收

从项目根运行，bin、tests 使用技能绝对路径，输入与约束替换为工作文件路径。使用 Node.js 18+。validate 不需要浏览器。finalize 需要 Node 能加载 playwright 和可用的 Chromium，可用 CHROME_PATH 指定浏览器路径。

```sh
node bin/hwdiagram.mjs validate design.json --contract contract.json
node bin/hwdiagram.mjs finalize design.json --task demo --contract contract.json
node tests/representation.test.mjs
```

约束文件用于检查指定成员、路径、标签、网络位宽和顺序。缺少约束时不可宣称已验证设计完整性。几何检查关注主路径逆行和交叉、文字及模块重叠，浏览器阶段复核实际文字边界。按最终版宽检查字号至少 8 pt、线宽至少 0.5 pt，主路径零交叉，严格基准要求全部零交叉。以上为本项目阈值。遇到超限先拆视图、调列宽或调整连线，勿靠缩字过关。

逐张查看实际版宽的 PDF 和灰度图，确认标签、箭头、位宽和层次，记录人工结论。报告中的 pending 表示机器检查不替代人工验收。更换版宽或字体后重新检查。投稿使用独立 PDF，合订本用于审阅。编辑后保存 IR 并重新执行 finalize。此流程不执行 RTL 等价验证或时序签核。


## 共享组件库

在 modules 声明符号并从 layout.panels[].blocks 或流水线单元引用 ID，使用 [组件库](components.md)的 symbol，使用 paper 主题的图形、字体与端口。type 可省略，填写时须与组件一致。以旋转前的尺寸计算，宽度至少 120，固定引脚器件高度至少 104，有一行说明时至少 132。存储组件建议高 86，有说明时高 104。设置 rotation 和 mirror 后，90° 和 270° 需交换外框宽高。AMBA 箭头上下各预留 8 单位。

分区布局以 lines 的单项作为说明，detail 留给局部放大。一个块不能同时指定 symbol 与 representation。建议在概览使用重复实例表达，在独立详图展示符号。参考[十种存储和移位组件](../../../skills/sugar-architecture-ic/examples/cells/storage-paper.json)。

固定引脚的连线写作 `{"id":"data","from":"u_sr","fromPin":"Q","to":"u_mux","toPin":"B"}`。引脚名决定旋转后的接入边，不再指定偏移。未填引脚名时，按 ports 指定边（默认右出、左入）匹配唯一方向正确的引脚。无固定引脚的宏沿用 ports 和偏移。广播到多个同型引脚时共用 toPin。浏览器按变换后的外接框检查标签边界与碰撞。
