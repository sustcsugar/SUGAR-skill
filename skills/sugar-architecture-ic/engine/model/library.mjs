// Fixed symbol pins are in drawing order. Macro ports come from the design.
export const library = {
  alu: {"name":"算术逻辑单元","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"OP","side":"top","direction":"in"}]},
  mux: {"name":"多路选择器","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"S","side":"top","direction":"in"}]},
  demux: {"name":"解复用器","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y0","side":"right","direction":"out"},{"id":"Y1","side":"right","direction":"out"},{"id":"S","side":"top","direction":"in"}]},
  mul: {"name":"乘法器","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  add: {"name":"加法器","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  sub: {"name":"减法器","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  mac: {"name":"乘加单元","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"C","side":"top","direction":"in"}]},
  cmp: {"name":"比较单元","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  reg: {"name":"寄存器","group":"时序与寄存器","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  dff: {"name":"上升沿D触发器","group":"时序与寄存器","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  dffn: {"name":"下降沿D触发器","group":"时序与寄存器","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  dffr: {"name":"低有效复位D触发器","group":"时序与寄存器","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"},{"id":"RN","side":"top","direction":"in"}]},
  latch: {"name":"D锁存器","group":"时序与寄存器","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"EN","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  tff: {"name":"T触发器","group":"时序与寄存器","type":"memory","pins":[{"id":"T","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  jkff: {"name":"JK触发器","group":"时序与寄存器","type":"memory","pins":[{"id":"J","side":"left","direction":"in"},{"id":"CLK","side":"left","direction":"in"},{"id":"K","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  and: {"name":"与门","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  nand: {"name":"与非门","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  or: {"name":"或门","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  nor: {"name":"或非门","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  xor: {"name":"异或门","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  xnor: {"name":"同或门","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  inv: {"name":"反相器","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  buf: {"name":"缓冲器","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  tbuf: {"name":"三态缓冲器","group":"基础逻辑","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"EN","side":"top","direction":"in"}]},
  clk: {"name":"时钟源","group":"时钟","type":"control","pins":[{"id":"CLK","side":"right","direction":"out"}]},
  osc: {"name":"振荡器","group":"时钟","type":"control","pins":[{"id":"CLK","side":"right","direction":"out"}]},
  pll: {"name":"锁相环","group":"时钟","type":"control","pins":[{"id":"REF","side":"left","direction":"in"},{"id":"CLK","side":"right","direction":"out"}]},
  clkdiv: {"name":"分频器","group":"时钟","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  clkbuf: {"name":"时钟缓冲器","group":"时钟","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  clkinv: {"name":"时钟反相器","group":"时钟","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  clkmux: {"name":"时钟选择器","group":"时钟","type":"control","pins":[{"id":"A","side":"left","direction":"in"},{"id":"B","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"S","side":"top","direction":"in"}]},
  icg: {"name":"集成时钟门控","group":"时钟","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"EN","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  sicg: {"name":"扫描时钟门控","group":"时钟","type":"control","pins":[{"id":"CLK","side":"left","direction":"in"},{"id":"EN","side":"left","direction":"in"},{"id":"TE","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"}]},
  amp: {"name":"放大器","group":"模拟","type":"interface","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  opamp: {"name":"运算放大器","group":"模拟","type":"interface","pins":[{"id":"N","side":"left","direction":"in"},{"id":"P","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  comparator: {"name":"模拟比较器","group":"模拟","type":"interface","pins":[{"id":"P","side":"left","direction":"in"},{"id":"N","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"}]},
  mem: {"name":"通用存储器","group":"存储","type":"memory"},
  rom: {"name":"只读存储器","group":"存储","type":"memory"},
  ram: {"name":"随机存储器","group":"存储","type":"memory"},
  sram: {"name":"静态随机存储器","group":"存储","type":"memory"},
  dram: {"name":"动态随机存储器","group":"存储","type":"memory"},
  rf: {"name":"寄存器堆","group":"存储","type":"memory"},
  fifo: {"name":"先进先出队列","group":"存储","type":"memory"},
  buffer: {"name":"数据缓冲区","group":"存储","type":"memory"},
  stack: {"name":"后进先出栈 LIFO","group":"存储","type":"memory"},
  shift_register: {"name":"移位寄存器","group":"时序与寄存器","type":"memory","pins":[{"id":"D","side":"left","direction":"in"},{"id":"Q","side":"right","direction":"out"},{"id":"CLK","side":"top","direction":"in"}]},
  barrel_shifter: {"name":"桶形移位器（桶型寄存器）","group":"运算与选择","type":"compute","pins":[{"id":"A","side":"left","direction":"in"},{"id":"Y","side":"right","direction":"out"},{"id":"SHAMT","side":"top","direction":"in"}]},
  line_buffer: {"name":"行缓冲区","group":"存储","type":"memory"},
  window_buffer: {"name":"窗口缓冲区","group":"存储","type":"memory"},
  ping_pong_buffer: {"name":"乒乓缓冲区","group":"存储","type":"memory"},
  circular_buffer: {"name":"环形缓冲区","group":"存储","type":"memory"},
  multi_bank_sram: {"name":"多体静态随机存储器","group":"存储","type":"memory"},
  cache: {"name":"高速缓存","group":"存储","type":"memory"},
  sm: {"name":"流式多处理器","group":"计算层级","type":"compute"},
  pe: {"name":"处理单元","group":"计算层级","type":"compute"},
  amba: {"name":"AMBA互联","group":"AMBA 互联","type":"bus"},
  axi: {"name":"高级可扩展接口","group":"AMBA 互联","type":"bus"},
  ahb: {"name":"高级高性能总线","group":"AMBA 互联","type":"bus"},
  apb: {"name":"高级外设总线","group":"AMBA 互联","type":"bus"},
  aoi21: {"group": "复合门", "type": "compute", "name": "与或非21", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  oai21: {"group": "复合门", "type": "compute", "name": "或与非21", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  aoi22: {"group": "复合门", "type": "compute", "name": "与或非22", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "D", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  oai22: {"group": "复合门", "type": "compute", "name": "或与非22", "pins": [{"id": "A", "side": "left", "direction": "in"}, {"id": "B", "side": "left", "direction": "in"}, {"id": "C", "side": "left", "direction": "in"}, {"id": "D", "side": "left", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  sdff: {"group": "时序与寄存器", "type": "memory", "name": "扫描触发器", "pins": [{"id": "D", "side": "left", "direction": "in"}, {"id": "SI", "side": "left", "direction": "in"}, {"id": "CLK", "side": "left", "direction": "in"}, {"id": "SE", "side": "top", "direction": "in"}, {"id": "Q", "side": "right", "direction": "out"}]},
  sync2: {"group": "时序与寄存器", "type": "memory", "name": "两级同步器", "pins": [{"id": "D", "side": "left", "direction": "in"}, {"id": "CLK", "side": "left", "direction": "in"}, {"id": "Q", "side": "right", "direction": "out"}]},
  cdc: {"group": "跨时钟域", "type": "control", "name": "跨时钟域"},
  cdc_pulse: {"group": "跨时钟域", "type": "control", "name": "脉冲同步"},
  cdc_handshake: {"group": "跨时钟域", "type": "control", "name": "握手同步"},
  async_fifo: {"group": "跨时钟域", "type": "memory", "name": "异步FIFO"},
  adc: {"group": "模拟", "type": "interface", "name": "模数转换器", "pins": [{"id": "IN", "side": "left", "direction": "in"}, {"id": "CLK", "side": "top", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  dac: {"group": "模拟", "type": "interface", "name": "数模转换器", "pins": [{"id": "IN", "side": "left", "direction": "in"}, {"id": "CLK", "side": "top", "direction": "in"}, {"id": "Y", "side": "right", "direction": "out"}]},
  ldo: {"group": "模拟", "type": "interface", "name": "低压差稳压器", "pins": [{"id": "VIN", "side": "left", "direction": "in"}, {"id": "EN", "side": "top", "direction": "in"}, {"id": "VOUT", "side": "right", "direction": "out"}]},
  serdes: {"group": "高速接口", "type": "interface", "name": "串行解串器"},
  phy: {"group": "高速接口", "type": "interface", "name": "物理层"},
  noc_router: {"group": "计算层级", "type": "compute", "name": "片上网络路由器"},
  tensor_core: {"group": "计算层级", "type": "compute", "name": "张量核心"},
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
