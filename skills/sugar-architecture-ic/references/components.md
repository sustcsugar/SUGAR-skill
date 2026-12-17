# 硬件组件与引脚

用 `node bin/catalog.mjs catalog` 构建图鉴。打开 catalog/index.html 搜索、按类别筛选、复制模块 JSON 或下载当前主题的透明 SVG。catalog/svg 为浅色主题的独立文件。把模块放入 IR 的 modules，确保 id 全局唯一。symbol 控制轮廓，type 决定语义类别，edits.tint 只改配色。省略 symbol 保留原来的通用矩形。不要根据标签子串自动猜器件。

## 模型

固定符号省略 ports 时编译器会生成下表中的端口，名称区分大小写。左、右两侧从上到下排列。上方为控制输入。使用节点 ID 和端口名连接，如 u_mux.Y 到 u_reg.D。若需标注位宽、协议或自定义名称，显式传入整组 ports，采用下表顺序、方向和边。不能用 count 或 alignPorts 改变固定引脚。无连接的短线代表未展示的连接，不能据此推断悬空或固定电平。

```json
{
  "version": 1, "title": "选择与寄存（局部）", "columns": 2,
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

