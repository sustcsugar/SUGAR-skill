# 绘图前的三次决策

## 1 先确认范围

在独立工作目录写 modules.json。按模块定义合并实例，列出顶层、外部端点和内部模块。向用户展示表格，列为模块类型、实例 ID 或范围、数量、职责、来源、待确认项。汇总类型数与实例总数，列出本次省略范围。询问“是否同意按此模块清单继续？可直接指出增删项。” 到此停止，不构建拓扑或画图。修订后重新展示。得到明确同意才把 approved 改为 true，保存用户答复。变更清单时递增 revision，清除批准，旧拓扑失效。

```json
{"revision":1,"approved":false,"modules":[
 {"type":"TOP","instances":["top"]},
 {"type":"PIPE","instances":["p0","p1"]}]}
```

## 2 固化结构并选择图和布局

在同目录写 topology.json。每个实例一个稳定 ID，不含点号。唯一根的 parent 为 null。包含关系无环，信号允许反馈。以设计资料核实每条有向边，注明来源，未知连接列为待确认，禁止从相邻位置推导。以下为格式示例，views 起初留空，选择后填写。

```json
{"revision":1,"nodes":[{"id":"top","parent":null},{"id":"p0","parent":"top"},{"id":"p1","parent":"top"}],
 "edges":[{"id":"d","from":"p0","to":"p1","kind":"data","bits":32}],
 "views":{"main":{"drawing":"数据通路","layout":"pipeline","nodes":["p0","p1"],"edges":["d"],"repeat":{"PIPE":"all"}}}}
```

向用户展示包含树摘要和关键数据流。分别列出适合当前目标的绘图类型、布局选择，各给一个推荐和具体理由，允许组合或自定义。等待选择。用户已经指定的项目标为已选。

| 用户目标 | 绘图类型候选 | 布局候选 |
|---|---|---|
| 系统边界与资源 | SoC 总览、IP 内部结构、AMBA 互联 | 嵌套分组、总线横排、分区 panel |
| 并行计算 | GPU/SM 阵列、运算单元详图 | 网格、多视图局部放大 |
| 逐拍数据流 | 数据通路、流水级图 | 横排、pipeline 多泳道 |
| 多路合成 | 有序归约、合成单元详图 | reduction 平衡树、分区 panel |
| 时序与更新 | 像素时序、CDC 握手 | timing 周期矩阵、分区 panel |

## 3 分析重复并询问

运行 `node bin/hwdiagram.mjs analyze modules.json topology.json`。按返回类型核实实例是否同构、顺序是否有意义。先说明 V1 可逐路编辑且仅支持全部展开，V2 支持堆叠等表达且 HTML 只读。两者都需要时推荐共享拓扑的两个视图。逐组列出数量、推荐及理由，询问选择，可一次批量回复。无重复则跳过。以八路计算单元为例：

- stack 堆叠实例，概览节省空间，标出 ×8。
- ends 首尾实例与省略号，保留编号方向及中间实例范围。
- array-detail 阵列加局部放大，适合解释并行性和单路运算。
- all 全部展开，适合逐路核对。

记录每个视图的 repeat。论文模式按 [实例表达](representation.md) 设置自动布局，也可选 collapsed 单块聚合或 array 阵列。工程模式保留全量展开。确认展示方式后才可生成 IR。

## 确认凭据

在工作目录运行 CLI，下列命令中的尖括号要替换为真实回复及其上下文来源。每次用户答复后立即记录对应步骤，不预填、不代答。view 在填写视图后记录，repeat 在填入重复实例选择后记录。没有重复实例时自动跳过最后一步。工程模式 layout 取 grid，论文模式取主面板 layout。

```sh
node bin/hwdiagram.mjs confirm . inventory --source "<来源>" --answer "<原话>"
node bin/hwdiagram.mjs confirm . view --view main --source "<来源>" --answer "<原话>"
node bin/hwdiagram.mjs confirm . repeat --view main --source "<来源>" --answer "<原话>"
```

session.json 留在工作目录，可能包含私人答复。摘要用于识别变更，无法鉴别答复者身份。finalize 新图默认 author，--mode rebuild 只接受此前交付的同一输入，内置 examples 自动为 fixture。validate 默认 inspect，仅供检查，不能代替审批。版本或内容变化后重开受影响的决定。命令示例中的 bin 路径应替换为安装路径。

## 编译

各图稿与两个 JSON 同目录，顶层 viewId 对应 views 键。用拓扑选出 nodes 和按图稿顺序排列的 edges。v1 用端口全名和展开 ID，v2 折叠块的 members 列出全部真实实例，自动归约节点也列入 nodes，自动树边由有序 inputs 与独立约束验证。详图另建视图，共用原 ID。省略的内部边保留在总拓扑并注明原因。运行 validate 和 finalize，拓扑冲突先追查资料，禁止反向照抄图稿覆盖拓扑。交付清单、拓扑和图稿。旧的独立 IR 可直接复验。

