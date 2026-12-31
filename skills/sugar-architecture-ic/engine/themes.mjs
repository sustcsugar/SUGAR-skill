import {readFileSync} from 'node:fs'
const baseThemes=Object.fromEntries(['paper','night','mono'].map(name=>[name,JSON.parse(readFileSync(new URL('../themes/'+name+'.json',import.meta.url),'utf8'))]))
export const palettes={...baseThemes,
  academic:{bg:'#ffffff',ink:'#101c2a',line:'#25384b',muted:'#354554',
    compute:['#c7d8ec','#263f59'],memory:['#e1f2e9','#184838'],control:['#f2c58f','#603b14'],
    bus:['#c2b1cf','#443155'],interface:['#bbdbe0','#14444c'],external:['#ededed','#404040'],group:['#fafafa','#445566']},
  manual:{...baseThemes.paper,ink:'#172435',line:'#263b50',compute:['#e5edf6','#365b81'],memory:['#ede5f6','#604984'],bus:['#dfd1ec','#604984'],control:['#f6edd3','#835d24']}}
export function paletteFor(theme){
  return typeof theme==='object'?{...palettes.paper,...theme}:palettes[theme||'paper']
}

// Render and audit the same fills without persisting inferred tints in edits.
const regionInk={
  compute:['#ebc6c5','#994a47','#713634'],
  control:['#daecd4','#527b46','#385c31'],
  memory:['#b0c5dc','#385d82','#254261'],
  interface:['#c9ddf3','#4c719f','#36547d'],
  group:['#e9edf2','#637080','#38475b'],
  external:['#eceef0','#586476','#364353'],
  bus:['#ffffff','#202c37','#16202b'],
  child:['#f3f3f3','#34414c','#16202b']
}
export function blockPaint(n,p){
  const role=n.tint||n.type
  if(p===palettes.paper&&n.tint===n.type){
    const key=n.type==='group'?n.region||'group':n.type==='bus'?'bus':n.parent?'child':null
    if(key)return {key:'region-'+key,colors:regionInk[key]}
  }
  return {key:role,colors:[...(p[role]||p.group),p.ink]}
}
export function pathInk(e,p){
  return e.main&&p===palettes.paper?(e.kind==='control'?'#2259a5':'#bb3032'):p.line
}
