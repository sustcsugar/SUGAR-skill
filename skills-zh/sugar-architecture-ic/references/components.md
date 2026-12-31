# 硬件组件与引脚

用 `node bin/catalog.mjs catalog` 构建图鉴。打开 catalog/index.html 搜索、按类别筛选、复制模块 JSON 或下载当前主题的透明 SVG。catalog/svg 为浅色主题的独立文件。把模块放入 IR 的 modules，确保 id 全局唯一。symbol 控制轮廓，type 决定语义类别，edits.tint 只改配色。省略 symbol 保留原来的通用矩形。不要根据标签子串自动猜器件。

## 模型

固定符号省略 ports 时编译器会生成下表中的端口，名称区分大小写。左、右两侧从上到下排列。上方为控制输入。使用节点 ID 和端口名连接，如 u_mux.Y 到 u_reg.D。若需标注位宽、协议或自定义名称，显式传入整组 ports，采用下表顺序、方向和边。不能用 count 或 alignPorts 改变固定引脚。无连接的短线代表未展示的连接，不能据此推断悬空或固定电平。

```json
{
  "version": 3, "title": "选择与寄存（局部）", "columns": 2,
  "modules": [
    {"id":"u_mux","type":"compute","symbol":"mux","label":"MUX"},
    {"id":"u_reg","type":"memory","symbol":"reg","label":"REG"}
  ],
  "connections": [{"from":"u_mux.Y","to":"u_reg.D","kind":"data"}]
}
```

| 类别 | symbol | type | 有序端口（左入、右出、上入） |
|---|---|---|---|
| 运算与选择 | `alu` | compute | 左A · 左B · 右Y · 上OP |
| 运算与选择 | `mux` | compute | 左A · 左B · 右Y · 上S |
| 运算与选择 | `demux` | compute | 左A · 右Y0 · 右Y1 · 上S |
| 运算与选择 | `mul` | compute | 左A · 左B · 右Y |
| 运算与选择 | `add` | compute | 左A · 左B · 右Y |
| 运算与选择 | `sub` | compute | 左A · 左B · 右Y |
| 运算与选择 | `mac` | compute | 左A · 左B · 右Y · 上C |
| 运算与选择 | `cmp` | compute | 左A · 左B · 右Y |
| 时序与寄存器 | `reg` | memory | 左D · 左CLK · 右Q |
| 时序与寄存器 | `dff` | memory | 左D · 左CLK · 右Q |
| 时序与寄存器 | `dffn` | memory | 左D · 左CLK · 右Q |
| 时序与寄存器 | `dffr` | memory | 左D · 左CLK · 右Q · 上RN |
| 时序与寄存器 | `latch` | memory | 左D · 左EN · 右Q |
| 时序与寄存器 | `tff` | memory | 左T · 左CLK · 右Q |
| 时序与寄存器 | `jkff` | memory | 左J · 左CLK · 左K · 右Q |
| 基础逻辑 | `and` | compute | 左A · 左B · 右Y |
| 基础逻辑 | `nand` | compute | 左A · 左B · 右Y |
| 基础逻辑 | `or` | compute | 左A · 左B · 右Y |
| 基础逻辑 | `nor` | compute | 左A · 左B · 右Y |
| 基础逻辑 | `xor` | compute | 左A · 左B · 右Y |
| 基础逻辑 | `xnor` | compute | 左A · 左B · 右Y |
| 基础逻辑 | `inv` | compute | 左A · 右Y |
| 基础逻辑 | `buf` | compute | 左A · 右Y |
| 基础逻辑 | `tbuf` | compute | 左A · 右Y · 上EN |
| 时钟 | `clk` | control | 右CLK |
| 时钟 | `osc` | control | 右CLK |
| 时钟 | `pll` | control | 左REF · 右CLK |
| 时钟 | `clkdiv` | control | 左CLK · 右Q |
| 时钟 | `clkbuf` | control | 左CLK · 右Q |
| 时钟 | `clkinv` | control | 左CLK · 右Q |
| 时钟 | `clkmux` | control | 左A · 左B · 右Y · 上S |
| 时钟 | `icg` | control | 左CLK · 左EN · 右Q |
| 时钟 | `sicg` | control | 左CLK · 左EN · 左TE · 右Q |
| 模拟 | `amp` | interface | 左A · 右Y |
| 模拟 | `opamp` | interface | 左N · 左P · 右Y |
| 模拟 | `comparator` | interface | 左P · 左N · 右Y |
| 存储 | `mem` | memory | 由设计声明 |
| 存储 | `rom` | memory | 由设计声明 |
| 存储 | `ram` | memory | 由设计声明 |
| 存储 | `sram` | memory | 由设计声明 |
| 存储 | `dram` | memory | 由设计声明 |
| 存储 | `rf` | memory | 由设计声明 |
| 存储 | `fifo` | memory | 由设计声明 |
| 存储 | `buffer` | memory | 由设计声明 |
| 存储 | `stack` | memory | 由设计声明 |
| 时序与寄存器 | `shift_register` | memory | 左 D · 右 Q · 上 CLK |
| 运算与选择 | `barrel_shifter` | compute | 左 A · 右 Y · 上 SHAMT |
| 存储 | `line_buffer` | memory | 由设计声明 |
| 存储 | `window_buffer` | memory | 由设计声明 |
| 存储 | `ping_pong_buffer` | memory | 由设计声明 |
| 存储 | `circular_buffer` | memory | 由设计声明 |
| 存储 | `multi_bank_sram` | memory | 由设计声明 |
| 存储 | `cache` | memory | 由设计声明 |
| 计算层级 | `sm` | compute | 由设计声明 |
| 计算层级 | `pe` | compute | 由设计声明 |
| AMBA 互联 | `amba` | bus | 由设计声明 |
| AMBA 互联 | `axi` | bus | 由设计声明 |
| AMBA 互联 | `ahb` | bus | 由设计声明 |
| AMBA 互联 | `apb` | bus | 由设计声明 |
| 复合门 · 与或非21 | `aoi21` | compute | 左A · 左B · 左C · 右Y |
| 复合门 · 或与非21 | `oai21` | compute | 左A · 左B · 左C · 右Y |
| 复合门 · 与或非22 | `aoi22` | compute | 左A · 左B · 左C · 左D · 右Y |
| 复合门 · 或与非22 | `oai22` | compute | 左A · 左B · 左C · 左D · 右Y |
| 时序与寄存器 · 扫描触发器 | `sdff` | memory | 左D · 左SI · 左CLK · 上SE · 右Q |
| 时序与寄存器 · 两级同步器 | `sync2` | memory | 左D · 左CLK · 右Q |
| 跨时钟域 · 跨时钟域 | `cdc` | control | 由设计声明 |
| 跨时钟域 · 脉冲同步 | `cdc_pulse` | control | 由设计声明 |
| 跨时钟域 · 握手同步 | `cdc_handshake` | control | 由设计声明 |
| 跨时钟域 · 异步FIFO | `async_fifo` | memory | 由设计声明 |
| 模拟 · 模数转换器 | `adc` | interface | 左IN · 上CLK · 右Y |
| 模拟 · 数模转换器 | `dac` | interface | 左IN · 上CLK · 右Y |
| 模拟 · 低压差稳压器 | `ldo` | interface | 左VIN · 上EN · 右VOUT |
| 高速接口 · 串行解串器 | `serdes` | interface | 由设计声明 |
| 高速接口 · 物理层 | `phy` | interface | 由设计声明 |
| 计算层级 · 片上网络路由器 | `noc_router` | compute | 由设计声明 |
| 计算层级 · 张量核心 | `tensor_core` | compute | 由设计声明 |

sm 和 pe 还可使用 group 类型包含真实子模块。宏组件只提供视觉类别，端口和协议必须来自设计资料。AMBA、AXI、AHB 和 APB 用粗双向箭头表示聚合互联，文字区分协议，直连 interface 支路显示为较窄的双向箭头，不表示带宽、通道数或实际交叉开关。AXI 的独立通道须按设计另行声明。ROM 锁形表示只读语义，SRAM 格纹、SM 条纹不表示实际 Bank 或 Lane 数量。

DFFN 为下降沿，DFFR 的 RN 为低有效复位，未指定同步或异步。SICG 的 TE 表示扫描使能。OPAMP 上负下正，模拟 COMPARATOR 上正下负。CMP 是数字比较占位，具体比较关系写入 label 或 detail。时钟路径示例用 control 虚线强调控制类信号。图形不提供电气仿真、时序约束或工艺库映射。

AOI21 输出为 ¬((A ∧ B) ∨ C)，OAI21 输出为 ¬((A ∨ B) ∧ C)。22 型第二组改用 C、D 两个输入。SDFF 的 SE 选择扫描输入 SI。SYNC2 表示两级寄存器同步单元。CDC、异步 FIFO、SerDes、PHY、NoC Router 与 Tensor Core 是架构宏，按实际设计声明接口。ADC、DAC、LDO 仅表示简化功能，省略供电、参考等辅助引脚。本库不验证跨时钟域安全性。

## 资料依据和抽象层次

以下资料用于确定绘制惯例，本库的路径和图标独立绘制。普通门电路采用美式特征轮廓。AMBA、SM 和存储宏使用本库的视觉约定，不声称存在统一标准图标。

- NVIDIA H100 overview，第 6 页。采用重复 SM、共享缓存和外存分层。<https://developer-blogs.nvidia.com/wp-content/uploads/2024/08/How-To-Write-A-CUDA-Program.pdf#page=6>
- Arm Introduction to AMBA AXI，图 3-3。区分协议互联与桥接模块。<https://documentation-service.arm.com/static/6560cd802c8b3557fee70a89#page=13>
- Chen 等，IEEE JSSC 2017，Eyeriss，图 10、12。互联和 PE 内部 FIFO、算术数据路径分开画。<https://eems.mit.edu/wp-content/uploads/2016/11/eyeriss_jssc_2017.pdf#page=8>
- Chen 等，IEEE JETCAS 2019，Eyeriss v2，图 5、6。分层表示计算簇、存储簇和互联。<https://eems.mit.edu/wp-content/uploads/2019/04/2019_jetcas_eyerissv2.pdf#page=4>
- University of Pittsburgh，Datapath Elements。ALU、MUX 和寄存器接口。<https://people.cs.pitt.edu/~cho/cs0447/currentsemester/handouts/lect-datapath_4up.pdf#page=2>
- TI，组合逻辑和时钟边沿符号。<https://www.ti.com/lit/ds/symlink/sn74lvc1g57.pdf> 和 <https://www.ti.com/lit/ds/symlink/sn74ahct74q-q1.pdf#page=2>
- Analog Devices，运放极性。<https://wiki.analog.com/_media/resources/eval/user-guides/two_opamp_test_loop.pdf#page=4>
- SkyWater SKY130，带扫描门控时钟单元接口。<https://skywater-pdk.readthedocs.io/en/main/contents/libraries/sky130_fd_sc_hs/cells/sdlclkp/README.html>


## 存储与移位

[自由布局](../../../skills/sugar-architecture-ic/examples/cells/storage.json)和 [分区布局](../../../skills/sugar-architecture-ic/examples/cells/storage-paper.json)包含相同的十种符号。符号内部的槽数、箭头和级数只是结构提示，不声明实际深度、占用率、有效周期或网表连接。实际参数写入 自动布局的 detail 或分区布局的 lines 首行，端口和连接以设计为准。需要准确展示每级逻辑时，把各级作为独立实例展开。

| 设计意图 | 画法与选用条件 |
| --- | --- |
| FIFO | `fifo` 用两端同向箭头和横向槽列表示先入先出。读写指针、满空信号按设计添加。跨域 FIFO 仍用 `async_fifo`。 |
| Buffer | `buffer` 用双线存储窗口表示暂存，外侧短线表示数据通路，不指定访问次序。环形缓冲区需补充指针，乒乓缓冲区需展开两个 bank 与切换控制。逻辑缓冲门用 `buf`。 |
| Stack | `stack` 以同端入栈、出栈和栈顶指示区分 LIFO。图标不规定地址增长方向或 SP 更新方式。 |
| 移位寄存器 | `shift_register` 以共享时钟和级间箭头表示串行移位。带抽头、并行装载或使能时用详图展示。 |
| 桶形移位器 | `barrel_shifter` 以 1、2、4 位可选移位级表示组合网络。上方总线代表移位量 SHAMT，各级取对应控制位。数字表示可选位移权重，不表示时钟周期。 |
| 行缓冲区 | `line_buffer` 以平行长条及折返路径表示连续扫描行。 |
| 窗口缓冲区 | `window_buffer` 以二维栅格、高亮子区和滑动方向表示邻域。 |
| 乒乓缓冲区 | `ping_pong_buffer` 以两块存储和交替箭头表示读写角色交换。 |
| 环形缓冲区 | `circular_buffer` 以分段闭环表示地址回绕。 |
| 多体 SRAM | `multi_bank_sram` 以独立分列的阵列与公共接口表示多个 bank。 |

“桶型寄存器”按桶形移位器处理，统一使用 `barrel_shifter`。确认存在输出寄存器时另接 `reg`。旧草稿若用过 barrel_register，需核对 CLK 和 D/Q 连接，组合器件改用 A/Y 和 SHAMT。

### 图例参考

符号为本库原创简图。厂商材料用于确认端口、存储策略及计算边界，论文提供结构表达参考。Synopsys 仅参考公开 IP 目录。

- [AMD PG057 FIFO Generator，图 1-8](https://docs.amd.com/api/khub/documents/Ds0JjAYlvIFpRMxJMOrbRw/content) 与 [DW_fifo_s1_sf](https://www.synopsys.com/dw/ipdir.php?c=DW_fifo_s1_sf) 用于区分接口封装与基本队列。
- [Vivado HLS UG902](https://docs.amd.com/api/khub/documents/JAV3BHv2zlKiFEvPkEX6qA/content#page=84) 讨论乒乓存储。[NSDI 2014，图 1](https://files.usenix.org/s3fs-public/cdn/nsdi14-paper-dragojevic.pdf#page=4) 展示环形缓冲区。通用 Buffer 不默认其中任何一种实现。
- [Arm Cortex-M 栈操作，图 1](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/how-much-stack-memory-do-i-need-for-my-arm-cortex--m-applications) 与 [DW_stack](https://www.synopsys.com/dw/ipdir.php?c=DW_stack) 用于区分栈顶语义与具体实现。
- [AMD UG474 Shift Register Data Flow](https://docs.amd.com/r/en-US/ug474_7Series_CLB/Shift-Register-Data-Flow) 说明移位与读出关系。
- [Arm ARM7TDMI TRM，图 1-2](https://documentation-service.arm.com/static/5e8e1323fd977155116a3129?token=#page=29)、[DW01_bsh](https://www.synopsys.com/dw/ipdir.php?c=DW01_bsh) 和 [IEEE TCAS-II，Das 与 Khatri，图 1](https://people.engr.tamu.edu/sunilkhatri/projects-web/papers/sabya-td-barrel-tcas.pdf#page=2) 分别对应数据通路位置、组件类别和多级选择结构。
