import {library,pinHeight} from '../model/library.mjs'

// A 120 × 72 symbol sits above the caption. Stubs extend to the routed box.
export function drawSymbol(n,p,text,rect){
  const k=n.symbol,def=library[k], [fill,stroke]=p[n.tint]
  const {x,y,w,h}=n,cx=x+w/2,cy=y+h/2
  const line=d=>`<path d="${d}" stroke="${p.line}" stroke-width="1.8" fill="none" stroke-linejoin="round"/>`
  const body=d=>`<path d="${d}" stroke="${stroke}" stroke-width="2" fill="${fill}" stroke-linejoin="round"/>`
  const mark=(a,b,s,size=13)=>text(a,b,size,s,p.ink,650,'middle',92)
  const dot=(a,b,r=5)=>`<circle cx="${a}" cy="${b}" r="${r}" stroke="${p.line}" stroke-width="2" fill="${p.bg}"/>`
  if(!def.pins){
    const group=n.type==='group',bus=n.type==='bus'
    const head=group?y+24:cy-(n.detail?10:0)
    let art=rect(n,fill,stroke,bus?1:5)
    if(bus){
      const a=x+28,b=x+w-28
      return body(`M${x} ${cy} L${a} ${y-8} V${y} H${b} V${y-8} L${x+w} ${cy} L${b} ${y+h+8} V${y+h} H${a} V${y+h+8}Z`)+
        text(cx,head,16,n.label,p.ink,650,'middle',w-60)+
        (n.detail?text(cx,cy+14,12,n.detail,p.muted,500,'middle',w-60,'description'):'')
    }
    // Macro slots illustrate access policy, never a declared capacity or occupancy.
    const storage={
      line_buffer: 'M4 2H100V10H4Z M4 14H100V22H4Z M4 26H100V34H4Z M100 6H105V18H100 M4 18H0V30H4 M83 3L88 6L83 9 M21 15L16 18L21 21 M83 27L88 30L83 33',
      window_buffer: 'M17 2H89V34H17Z M29 2V34 M41 2V34 M53 2V34 M65 2V34 M77 2V34 M17 10H89 M17 18H89 M17 26H89 M93 18H105L100 13 M105 18L100 23',
      ping_pong_buffer: 'M9 1H97V14H9Z M9 22H97V35H9Z M9 7H2V28H9 M97 7H104V28H97 M30 7H76L71 3 M76 7L71 11 M76 28H30L35 24 M30 28L35 32',
      circular_buffer: 'M30 2H76A16 16 0 0 1 76 34H30A16 16 0 0 1 30 2Z M30 10H76A8 8 0 0 1 76 26H30A8 8 0 0 1 30 10Z M30 2V10 M30 26V34 M76 2V10 M76 26V34 M53 2V10 M53 26V34 M14 18H22 M84 18H92 M38 18H68L63 13 M68 18L63 23',
      multi_bank_sram: 'M7 1h20v27h-20Z m0 9h20 m-20 9h20 M17 28V35 M31 1h20v27h-20Z m0 9h20 m-20 9h20 M41 28V35 M55 1h20v27h-20Z m0 9h20 m-20 9h20 M65 28V35 M79 1h20v27h-20Z m0 9h20 m-20 9h20 M89 28V35 M17 35H89',

      fifo:'M14 6H92V30H14Z M27 6V30 M40 6V30 M53 6V30 M66 6V30 M79 6V30 M0 18H14L9 13 M14 18L9 23 M92 18H106L101 13 M106 18L101 23',
      buffer:'M18 3H88V33H18Z M23 8H83V28H23Z M0 12H18 M0 24H18 M88 12H106 M88 24H106',
      stack:'M28 4V34H78V4 M28 14H78 M28 24H78 M40 0V12L35 7 M40 12L45 7 M66 12V0L61 5 M66 0L71 5 M86 9H102 M86 9L91 4 M86 9L91 14'
    }[k]
    if(storage){
      const compact=h<(n.detail?88:66)
      const scale=compact?Math.min(.4,(h-6)/36):1
      const tx=compact?x+7:cx-53,ty=compact?cy-18*scale:y+(h-(n.detail?40:22)-36)/2
      const labelX=compact?cx+24:cx,labelY=compact?head:y+h-(n.detail?31:14)
      const limit=w-(compact?58:12)
      const slots=k==='fifo'?Array.from({length:6},(_,i)=>
        `<rect x="${14+i*13}" y="6" width="13" height="24" fill="${i%2?p.bg:p.line}" fill-opacity=".14"/>`).join(''):''
      return art+'<g data-access="'+k+'" transform="translate('+tx+' '+ty+') scale('+scale+')">'+slots+line(storage)+(k==='window_buffer'?'<rect x="29" y="2" width="36" height="24" stroke="'+stroke+'" stroke-width="3" fill="'+stroke+'" fill-opacity=".23"/>':'')+'</g>'+
        text(labelX,labelY,16,n.label,p.ink,650,'middle',limit)+
        (n.detail?text(labelX,labelY+19,12,n.detail,p.muted,500,'middle',limit,'description'):'')
    }
    const icon={
      mem:'M1 4H23V20H1Z M1 10H23 M1 15H23',
      rom:'M5 10H19V22H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 14V18',
      ram:'M2 7H22L17 2 M22 17H2L7 22',
      sram:'M2 2H22V22H2Z M2 9H22 M2 15H22 M9 2V22 M15 2V22',
      dram:'M12 1V9 M3 9H21 M3 15H21 M12 15V23',
      rf:'M2 3H22V8H2Z M2 10H22V15H2Z M2 17H22V22H2Z',
      cache:'M7 2H22V16H7Z M4 6V19H19 M1 10V22H16',
      sm:'M1 2H23V22H1Z M1 15H23 M7 5V12 M12 5V12 M17 5V12',
      pe:'M2 2H22V22H2Z M7 7L17 17 M17 7L7 17',
      cdc:'M2 5H9V19H2Z M15 5H22V19H15Z M9 12H15',
      cdc_pulse:'M1 16H6V5H10V16H23 M14 2V22',
      cdc_handshake:'M1 7H22L17 2M23 17H2L7 22 M12 3V21',
      async_fifo:'M1 4H23V20H1Z M8 4V20 M16 4V20 M3 14L6 11 M18 14L21 11',
      serdes:'M1 3H6L15 12H23 M1 12H15 M1 21H6L15 12',
      phy:'M3 3V21 M21 3V21 M3 12H7L10 6L14 18L17 12H21',
      noc_router:'M6 6H18V18H6Z M12 0V6 M12 18V24 M0 12H6 M18 12H24 M6 6L18 18 M6 18L18 6',
      tensor_core:'M2 6L12 1L22 6V18L12 23L2 18Z M2 6L12 11L22 6 M12 11V23 M2 12L12 17L22 12'
    }[k]
    art+=`<g transform="translate(${x+14} ${head-12})">${line(icon)}</g>`
    art+=text(group?x+48:cx+14,head,16,n.label,p.ink,650,group?'start':'middle',w-60)
    if(n.detail)art+=text(cx,group?y+42:cy+14,12,n.detail,p.muted,500,'middle',w-20,'description')
    return art
  }

  const dx=(w-120)/2,dy=(h-104)/2
  const left=def.pins.filter(a=>a.side==='left'),right=def.pins.filter(a=>a.side==='right')
  const inv=['nand','nor','xnor','inv','clkinv'].includes(k)
  let shape='',extra='',start=26,end=94,top=6
  const square=()=>body('M26 6H94V66H26Z')
  const pulse=(x,y)=>line(`M${x} ${y}h7v-10h10v10h7`)
  if(k==='shift_register'){
    // All three stage symbols share one clock. No assumption about actual chain length.
    start=12;end=108
    shape=body('M12 19H36V57H12Z M48 19H72V57H48Z M84 19H108V57H84Z')
    extra=line('M24 19V8H96V19 M60 0V19 M19 19L24 26L29 19 M55 19L60 26L65 19 M91 19L96 26L101 19 M36 36H48L43 31 M48 36L43 41 M72 36H84L79 31 M84 36L79 41')
    top=0
  }else if(k==='barrel_shifter'){
    start=10;end=100;top=4
    const y0=36,step=34
    for(let i=0;i<3;i++){
      const x0=14+i*step
      shape+=body('M'+x0+' '+(y0-12)+'l18 5v14l-18 5Z')
      extra+=mark(x0+8,y0,String(1<<i),10)
      extra+=line('M'+(x0+9)+' 4V'+(y0-9.5))
      if(i<2)extra+=line('M'+(x0+18)+' '+y0+'h'+(step-18))
    }
    extra+=line('M10 '+y0+'H14 M23 4H'+(23+2*step))
  }else if(def.glyph==='compound'){
    // Two grouped inputs feed the final inverting gate.
    const aoi=k.startsWith('aoi'),four=left.length===4
    start=16;end=100
    const gate=(x,t,and)=>and?
      body(`M${x} ${t-10}h18a10 10 0 0 1 0 20h-18Z`):
      body(`M${x} ${t-10}q20 0 28 10q-8 10-28 10q8-10 0-20Z`)
    const t=four?22:25
    if(!four){start=10;extra+=line('M10 14V18H16 M10 36V32H16 M10 58H16')}
    shape=gate(16,t,aoi)+gate(72,36,!aoi)
    if(!aoi)extra+=line(`M16 ${t-7}h2 M16 ${t+7}h2`)
    extra+=line(`M44 ${t}H58V30H${aoi?75:72}`)
    if(four){
      shape+=gate(16,50,aoi)
      extra+=line(`M44 50H58V42H${aoi?75:72}`)
      if(!aoi)extra+=line('M16 43h2 M16 57h2')
    }else extra+=line(`M16 58H58V42H${aoi?75:72}`)
  }else if(['adc','dac','ldo'].includes(k)){
    shape=k==='ldo'?square():body(k==='adc'?'M26 6H80L94 36L80 66H26Z':'M40 6H94V66H40L26 36Z')
    extra=mark(60,20,k==='ldo'?'EN':'CLK',10)+mark(60,43,k==='adc'?'A→D':k==='dac'?'D→A':'LDO',15)
  }else if(k==='sync2'){
    shape=body('M26 8H54V64H26Z M66 8H94V64H66Z')
    extra=line('M54 22H66 M26 44L34 50L26 56 M66 44L74 50L66 56 M20 50V69H60V50H66')+mark(40,22,'D')+mark(80,22,'D')
  }else if(k==='alu'){
    shape=body('M26 2L94 17V55L26 70V46L42 36L26 26Z')
    top=9.5;extra=mark(63,36,'ALU')
  }else if(['mux','clkmux','demux'].includes(k)){
    shape=body(k==='demux'?'M26 17L94 2V70L26 55Z':'M26 2L94 17V55L26 70Z')
    top=9.5
    extra=mark(k==='demux'?82:38,22,'0',11)+mark(k==='demux'?82:38,50,'1',11)
    extra+=k==='clkmux'?pulse(53,41):mark(60,36,'S',11)
  }else if(k==='mac'){
    // A and B enter the product, C joins only at the accumulator.
    start=14;end=106;top=4
    shape=body('M14 17H52V55H14Z M68 17H106V55H68Z')
    extra=line('M24 27L42 45 M24 45L42 27 M52 36H68L62 32 M68 36L62 40 M60 4H87V17 M77 36H97 M87 26V46')
  }else if(['mul','add','sub','cmp'].includes(k)){
    shape=`<circle cx="60" cy="36" r="30" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
    start=60-Math.sqrt(704);end=90
    extra=mark(60,36,({mul:'×',add:'+',sub:'−',cmp:'=?'})[k],29)
  }else if(['and','nand'].includes(k)){
    shape=body('M26 8H66A28 28 0 0 1 66 64H26Z')
  }else if(['or','nor','xor','xnor'].includes(k)){
    shape=body('M24 8Q78 4 98 36Q78 68 24 64Q48 36 24 8Z')
    start=33;end=98
    if(k.includes('x'))extra=line('M16 8Q40 36 16 64')
  }else if(['amp','opamp','comparator','buf','inv','tbuf','clkbuf','clkinv'].includes(k)){
    shape=body('M26 3L94 36L26 69Z');top=19.5
    if(k==='opamp'||k==='comparator')extra=mark(37,22,k==='opamp'?'−':'+')+mark(37,50,k==='opamp'?'+':'−')
    if(k==='comparator')extra+=mark(57,36,'>',16)
    if(k==='amp')extra=mark(50,36,'A',17)
    if(k.startsWith('clk'))extra=pulse(37,41)
    if(k==='tbuf')extra=mark(58,33,'EN',10)
  }else if(def.glyph==='sequential'){
    shape=square()
    if(k==='sdff')extra+=mark(60,15,'SE',10)
    if(k==='reg')extra+=line('M31 6V66')
    left.forEach(({id},i)=>{
      const t=pinHeight(i,left.length)
      if(id==='CLK'){
        extra+=line(`M26 ${t-6}l10 6-10 6`)
        if(k==='dffn')extra+=dot(21,t)
      }else extra+=mark(42,t,id,12)
    })
    extra+=mark(80,36,'Q')
    if(k==='dffr'){extra+=dot(60,1)+mark(60,16,'RN',10);top=-4}
  }else if(['clk','osc'].includes(k)){
    end=90
    shape=`<circle cx="60" cy="36" r="30" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
    extra=k==='clk'?pulse(48,41):line('M40 36Q50 8 60 36T80 36')
  }else{
    shape=square()
    if(k==='icg'||k==='sicg'){
      left.forEach(({id},i)=>{extra+=mark(43,pinHeight(i,left.length),id,10)})
      extra+=pulse(63,41)
    }else extra=mark(60,36,k==='pll'?'PLL':'÷N',18)
  }
  let leads=''
  left.forEach((_,i)=>{
    const t=pinHeight(i,left.length)
    leads+=line(`M${-dx} ${t}H${k==='dffn'&&i===1?16:start}`)
  })
  if(inv||def.glyph==='compound'){extra+=dot(end+5,36);end+=10}
  right.forEach((_,i)=>{leads+=line(`M${end} ${pinHeight(i,right.length)}H${120+dx}`)})
  if(def.pins.some(a=>a.side==='top'))leads+=line(`M60 ${-dy-8}V${top}`)
  return `<g transform="translate(${x+dx} ${y+dy+8})">
    <rect x="${-dx}" y="${-dy-8}" width="${w}" height="${h}" fill="transparent"/>
    ${leads+shape+extra}</g>`+
    text(cx,y+dy+92,14,n.label,p.ink,600,'middle',w-12)+
    (n.detail?text(cx,y+dy+110,12,n.detail,p.muted,500,'middle',w-12,'description'):'')
}
