import {readFileSync} from 'node:fs'
const baseThemes=Object.fromEntries(['paper','night','mono'].map(name=>[name,JSON.parse(readFileSync(new URL('../themes/'+name+'.json',import.meta.url),'utf8'))]))
export const palettes={...baseThemes,
  academic:{...baseThemes.paper,ink:'#142942',line:'#304860',compute:['#e3f0fd','#304860'],memory:['#ddf4eb','#006b61'],control:['#fff2d9','#884814']},
  manual:{...baseThemes.paper,ink:'#172435',line:'#263b50',compute:['#e5edf6','#365b81'],memory:['#ede5f6','#604984'],bus:['#dfd1ec','#604984'],control:['#f6edd3','#835d24']}}
export function paletteFor(theme){
  return typeof theme==='object'?{...palettes.paper,...theme}:palettes[theme||'paper']
}
