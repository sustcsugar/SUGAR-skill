// Fixed symbol pins are in drawing order. Macro ports come from the design.
// keywords retain legacy catalog searches. glyph selects artwork independently of the displayed group.
export const library = {
  alu: {"keywords":"算术逻辑单元 运算与选择","name":"ALU","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"OP","side":"top","direction":"in"}]},
  mux: {"keywords":"多路选择器 运算与选择","name":"Multiplexer","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"S","side":"top","direction":"in"}]},
  demux: {"keywords":"解复用器 运算与选择","name":"Demultiplexer","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y0","side":"right","direction":"out"},{"id":"Y1","side":"right","direction":"out"},{"id":"S","side":"top","direction":"in"}]},
  mul: {"keywords":"乘法器 运算与选择","name":"Multiplier","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  add: {"keywords":"加法器 运算与选择","name":"Adder","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  sub: {"keywords":"减法器 运算与选择","name":"Subtractor","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  mac: {"keywords":"乘加单元 运算与选择","name":"MAC Unit","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"C","side":"top","direction":"in"}]},
  cmp: {"keywords":"比较单元 运算与选择","name":"Comparator","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  reg: {"keywords":"寄存器 时序与寄存器","glyph":"sequential","name":"Register","group":"Sequential and Registers","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  dff: {"keywords":"上升沿D触发器 时序与寄存器","glyph":"sequential","name":"Rising-Edge D Flip-Flop","group":"Sequential and Registers","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  dffn: {"keywords":"下降沿D触发器 时序与寄存器","glyph":"sequential","name":"Falling-Edge D Flip-Flop","group":"Sequential and Registers","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  dffr: {"keywords":"低有效复位D触发器 时序与寄存器","glyph":"sequential","name":"Active-Low Reset D Flip-Flop","group":"Sequential and Registers","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"},{"id":"RN","side":"top","direction":"in"}]},
  latch: {"keywords":"D锁存器 时序与寄存器","glyph":"sequential","name":"D Latch","group":"Sequential and Registers","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"EN","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  tff: {"keywords":"T触发器 时序与寄存器","glyph":"sequential","name":"T Flip-Flop","group":"Sequential and Registers","type":"memory","pins":[{"id":"T","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  jkff: {"keywords":"JK触发器 时序与寄存器","glyph":"sequential","name":"JK Flip-Flop","group":"Sequential and Registers","type":"memory","pins":[{"id":"J","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"K","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  and: {"keywords":"与门 基础逻辑","name":"AND Gate","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  nand: {"keywords":"与非门 基础逻辑","name":"NAND Gate","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  or: {"keywords":"或门 基础逻辑","name":"OR Gate","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  nor: {"keywords":"或非门 基础逻辑","name":"NOR Gate","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  xor: {"keywords":"异或门 基础逻辑","name":"XOR Gate","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  xnor: {"keywords":"同或门 基础逻辑","name":"XNOR Gate","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  inv: {"keywords":"反相器 基础逻辑","name":"Inverter","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  buf: {"keywords":"缓冲器 基础逻辑","name":"Buffer","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  tbuf: {"keywords":"三态缓冲器 基础逻辑","name":"Tri-State Buffer","group":"Basic Logic","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"EN","side":"top","direction":"in"}]},
  clk: {"keywords":"时钟源 时钟","name":"Clock Source","group":"Clock","type":"control","pins":[{"id":"CLK","side":"right","direction":"out"}]},
  osc: {"keywords":"振荡器 时钟","name":"Oscillator","group":"Clock","type":"control","pins":[{"id":"CLK","side":"right","direction":"out"}]},
  pll: {"keywords":"锁相环 时钟","name":"PLL","group":"Clock","type":"control","pins":[{"id":"REF","side":"left","direction":"in"},{"id":"CLK","side":"right","direction":"out"}]},
  clkdiv: {"keywords":"分频器 时钟","name":"Clock Divider","group":"Clock","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  clkbuf: {"keywords":"时钟缓冲器 时钟","name":"Clock Buffer","group":"Clock","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  clkinv: {"keywords":"时钟反相器 时钟","name":"Clock Inverter","group":"Clock","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  clkmux: {"keywords":"时钟选择器 时钟","name":"Clock Multiplexer","group":"Clock","type":"control","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"S","side":"top","direction":"in"}]},
  icg: {"keywords":"集成时钟门控 时钟","name":"Integrated Clock Gating","group":"Clock","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"EN","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  sicg: {"keywords":"扫描时钟门控 时钟","name":"Scan Clock Gating","group":"Clock","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"EN","side":"left","direction":"in"},{"id":"TE","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  amp: {"keywords":"放大器 模拟","name":"Amplifier","group":"Analog","type":"interface","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  opamp: {"keywords":"运算放大器 模拟","name":"Op-Amp","group":"Analog","type":"interface","pins":[{"id":"N","side":"left","direction":"in"},{"id":"P","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  comparator: {"keywords":"模拟比较器 模拟","name":"Analog Comparator","group":"Analog","type":"interface","pins":[{"id":"P","side":"left","direction":"in"},{"id":"N","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  mem: {"keywords":"通用存储器 存储","name":"Generic Memory","group":"Storage","type":"memory"},
  rom: {"keywords":"只读存储器 存储","name":"ROM","group":"Storage","type":"memory"},
  ram: {"keywords":"随机存储器 存储","name":"RAM","group":"Storage","type":"memory"},
  sram: {"keywords":"静态随机存储器 存储","name":"SRAM","group":"Storage","type":"memory"},
  dram: {"keywords":"动态随机存储器 存储","name":"DRAM","group":"Storage","type":"memory"},
  rf: {"keywords":"寄存器堆 存储","name":"Register File","group":"Storage","type":"memory"},
  fifo: {"keywords":"先进先出队列 存储","name":"FIFO Queue","group":"Storage","type":"memory"},
  buffer: {"keywords":"数据缓冲区 存储","name":"Data Buffer","group":"Storage","type":"memory"},
  stack: {"keywords":"后进先出栈 LIFO 存储","name":"LIFO Stack","group":"Storage","type":"memory"},
  shift_register: {"keywords":"移位寄存器 时序与寄存器","name":"Shift Register","group":"Sequential and Registers","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"},{"id":"CLK","side":"top","direction":"in"}]},
  barrel_shifter: {"keywords":"桶形移位器（桶型寄存器） 运算与选择","name":"Barrel Shifter","group":"Arithmetic and Selection","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"SHAMT","side":"top","direction":"in"}]},
  line_buffer: {"keywords":"行缓冲区 存储","name":"Line Buffer","group":"Storage","type":"memory"},
  window_buffer: {"keywords":"窗口缓冲区 存储","name":"Window Buffer","group":"Storage","type":"memory"},
  ping_pong_buffer: {"keywords":"乒乓缓冲区 存储","name":"Ping-Pong Buffer","group":"Storage","type":"memory"},
  circular_buffer: {"keywords":"环形缓冲区 存储","name":"Circular Buffer","group":"Storage","type":"memory"},
  multi_bank_sram: {"keywords":"多体静态随机存储器 存储","name":"Multi-Bank SRAM","group":"Storage","type":"memory"},
  cache: {"keywords":"高速缓存 存储","name":"Cache","group":"Storage","type":"memory"},
  sm: {"keywords":"流式多处理器 计算层级","name":"Streaming Multiprocessor","group":"Compute Hierarchy","type":"compute"},
  pe: {"keywords":"处理单元 计算层级","name":"Processing Element","group":"Compute Hierarchy","type":"compute"},
  amba: {"keywords":"AMBA互联 AMBA 互联","name":"AMBA Interconnect","group":"AMBA Interconnect","type":"bus"},
  axi: {"keywords":"高级可扩展接口 AMBA 互联","name":"Advanced eXtensible Interface","group":"AMBA Interconnect","type":"bus"},
  ahb: {"keywords":"高级高性能总线 AMBA 互联","name":"Advanced High-performance Bus","group":"AMBA Interconnect","type":"bus"},
  apb: {"keywords":"高级外设总线 AMBA 互联","name":"Advanced Peripheral Bus","group":"AMBA Interconnect","type":"bus"},
  aoi21: {"keywords":"与或非21 复合门","glyph":"compound","group": "Compound Gate", "type": "compute", "name": "AOI21", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  oai21: {"keywords":"或与非21 复合门","glyph":"compound","group": "Compound Gate", "type": "compute", "name": "OAI21", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  aoi22: {"keywords":"与或非22 复合门","glyph":"compound","group": "Compound Gate", "type": "compute", "name": "AOI22", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "D", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  oai22: {"keywords":"或与非22 复合门","glyph":"compound","group": "Compound Gate", "type": "compute", "name": "OAI22", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "D", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  sdff: {"keywords":"扫描触发器 时序与寄存器","glyph":"sequential","group": "Sequential and Registers", "type": "memory", "name": "Scan Flip-Flop", "pins": [{"id": "D", "side": "left", "direction": "in"}, {"id": "SI", "side": "left", "direction": "in"}, {"id": "CLK", "side": "left", "direction": "in"}, {"id": "SE", "side": "top", "direction": "in"}, {"id": "Q", "side": "right", "direction": "out"}]},
  sync2: {"keywords":"两级同步器 时序与寄存器","group": "Sequential and Registers", "type": "memory", "name": "Two-Stage Synchronizer", "pins": [{"id": "D", "side": "left", "direction": "in"}, {"id": "CLK", "side": "left", "direction": "in"}, {"id": "Q", "side": "right", "direction": "out"}]},
  cdc: {"keywords":"跨时钟域 跨时钟域","group": "Clock Domain Crossing", "type": "control", "name": "Clock Domain Crossing"},
  cdc_pulse: {"keywords":"脉冲同步 跨时钟域","group": "Clock Domain Crossing", "type": "control", "name": "Pulse Synchronizer"},
  cdc_handshake: {"keywords":"握手同步 跨时钟域","group": "Clock Domain Crossing", "type": "control", "name": "Handshake Synchronizer"},
  async_fifo: {"keywords":"异步FIFO 跨时钟域","group": "Clock Domain Crossing", "type": "memory", "name": "Async FIFO"},
  adc: {"keywords":"模数转换器 模拟","group": "Analog", "type": "interface", "name": "ADC", "pins": [{"id": "IN", "side": "left", "direction": "in"}, {"id": "CLK", "side": "top", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  dac: {"keywords":"数模转换器 模拟","group": "Analog", "type": "interface", "name": "DAC", "pins": [{"id": "IN", "side": "left", "direction": "in"}, {"id": "CLK", "side": "top", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  ldo: {"keywords":"低压差稳压器 模拟","group": "Analog", "type": "interface", "name": "LDO Regulator", "pins": [{"id": "VIN", "side": "left", "direction": "in"}, {"id": "EN", "side": "top", "direction": "in"}, {"id": "VOUT", "side": "right", "direction": "out"}]},
  serdes: {"keywords":"串行解串器 高速接口","group": "High-Speed Interface", "type": "interface", "name": "SerDes"},
  phy: {"keywords":"物理层 高速接口","group": "High-Speed Interface", "type": "interface", "name": "PHY"},
  noc_router: {"keywords":"片上网络路由器 计算层级","group": "Compute Hierarchy", "type": "compute", "name": "NoC Router"},
  tensor_core: {"keywords":"张量核心 计算层级","group": "Compute Hierarchy", "type": "compute", "name": "Tensor Core"},
}

export function symbolPorts(m,fail){
  if(!m.symbol)return m.ports
  const def=library[m.symbol]
  if(m.type!==def.type && !(m.type==='group'&&['sm','pe'].includes(m.symbol)))fail('M_SYMBOL_TYPE',m.id)
  if(!def.pins)return m.ports
  if(m.alignPorts)fail('P_SYMBOL_ALIGN',m.id)
  const ports=m.ports||def.pins
  if(ports.length!==def.pins.length||ports.some((p,i)=>{
    const pin=def.pins[i]
    return p.side!==pin.side||p.direction!==pin.direction||p.count>1||
      def.pins.some(q=>q.id===p.id)&&pin.id!==p.id
  }))fail('P_SYMBOL_ORDER',m.id)
  return ports
}

export function pinHeight(i,count){
  return count===4?15+14*i:count===1?36:count===2?22+28*i:14+22*i
}
