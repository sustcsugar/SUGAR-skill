// Use the same sRGB gray sample for the vector paint and the quality report.
export function grayLevel(color){
  if(color==='white')return 255
  if(color==='black')return 0
  const [r,g,b]=color.slice(1).match(/../g).map(x=>parseInt(x,16))
  return Math.round(.2126*r+.7152*g+.0722*b)
}

export function outputLevel(c,mode,bg){
  const y=grayLevel(c)
  return mode==='bw'?((y<128)===(grayLevel(bg)<128)?255:0):y
}

export function paintOutput(svg,mode,bg){
  if(!mode||mode==='color')return svg
  return svg.replace(/ (fill|stroke)="(#[a-f0-9]{6}|white|black)"/gi,(_,attr,c)=>{
    const byte=outputLevel(c,mode,bg)
    return ' '+attr+'="#'+byte.toString(16).padStart(2,'0').repeat(3)+'"'
  })
}

// Typographic and line hierarchy in design units. Print limits are separate.
export function academicStyle(svg){
  return svg.replace(/ font-family="[^"]*"/g,' font-family="Arial, Helvetica, Microsoft YaHei, sans-serif"')
    .replace(/ rx="[\d.]+"/g,' rx="0"')
    .replace(/ font-weight="(600|650)"/g,' font-weight="700"')
    .replace(/stroke-linejoin="round"/g,'stroke-linejoin="miter"')
    .replace(/stroke-dasharray="6 4"/g,'stroke-dasharray="5 3"')
    .replace(/stroke-width="([.\d]+)"/g,(_,n)=>'stroke-width="'+(+n>2?2.4:+n>=1.8?1.6:+n>=1.2?1.2:.85)+'"')
}
