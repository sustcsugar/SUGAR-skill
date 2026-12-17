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
