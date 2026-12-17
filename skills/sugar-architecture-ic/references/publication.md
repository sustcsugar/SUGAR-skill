# 论文图工作流

从 examples/osd 下最接近的 JSON 复制输入，保留 version 2 和 profile "publication"。每个视图只回答一个问题。先从设计说明独立整理 contracts 下的约束，再写布局。缺失的参数需标为假设，不要由图形反推设计。保留原始文件，输出到新目录。

## 建模

- 01-overview 展示 panel 中的模块、分区、注释和网络。用 members 折叠同构实例，连接仍可引用成员 ID。展开图另存一份，维持实例次序。用 named 同名标签表达跨区低频控制，明确驱动端和接收端。
- broadcast 展开时使用左侧驱动、右侧接收的一条主干，分支点带圆点。多个接收同一值的端口才可广播。独立数据通道用 bundle 或 interface 聚合，标明 lanes、单通道位宽和 fields。读请求与返回分开注明方向。不要把重复通道误标成共享总线。
- 02-pipe 的 pipeline 按 stages 的 edge 和 weight 分配列，用 lanes 的 cells 指定 col 和 span。数据和有效标记对齐，跨拍操作占多列。局部细节用单独 panel。
- 03-tree 的 reduction 按输入顺序两两归约，输入数须为二次幂。配置 columns 和 pitch，保持前景和背景操作数的次序，禁止为减少交叉交换图层。
- 04-timing 的 timing 对齐事件列和各行持续区间。分开描述像素拍、跨域握手及生效条件。异步等待不能推定为固定数量的像素周期。

## 编译与验收

从技能目录运行 Node.js 18+。validate 不需要浏览器。finalize 需要 Node 能加载 playwright 和可用的 Chromium，可用 CHROME_PATH 指定浏览器路径。

```sh
node bin/hwdiagram.mjs validate examples/osd/01-overview.json --contract examples/osd/contracts/01.json
node bin/hwdiagram.mjs finalize examples/osd/01-overview.json out/01-overview.html --contract examples/osd/contracts/01.json
node tests/publication.test.mjs
```

其余视图依次替换为 02-pipe、03-tree、04-timing 和对应编号的约束文件。四图生成后用装有 PyMuPDF 的 Python 运行以下基准脚本，输入为含 top 和 pipe 的原始 OSD 目录及新输出目录。

```sh
python tests/osd-benchmark.py D:/work/OSD/dvp24/sugar out
```

约束文件用于检查指定成员、路径、标签、网络位宽和顺序。缺少约束时不可宣称已验证设计完整性。几何检查关注主路径逆行和交叉、文字及模块重叠，浏览器阶段复核实际文字边界。按最终版宽检查字号至少 8 pt、线宽至少 0.5 pt，主路径零交叉，OSD 基准要求全部零交叉。以上为本项目阈值。遇到超限先拆视图、调列宽或调整连线，勿靠缩字过关。

逐张查看实际版宽的 PDF 和灰度图，确认标签、箭头、位宽和层次，记录人工结论。报告中的 pending 表示机器检查不替代人工验收。更换版宽或字体后重新检查。投稿使用独立 PDF，合订本用于审阅。HTML 仅供浏览，编辑 JSON 后重新生成。此流程不执行 RTL 等价验证或时序签核。

